import { useCallback, useEffect, useState } from 'react';
import { api, ApiError, StudentAssignmentDto } from '../api/client';
import { DICT, Lang } from '../i18n/translations';

export function TasksPage({ lang }: { lang: Lang }) {
  const t = DICT[lang];
  const [assignments, setAssignments] = useState<StudentAssignmentDto[]>([]);
  const [subjects, setSubjects] = useState<[number, string][]>([]);
  const [subjectFilter, setSubjectFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedFiles, setSelectedFiles] = useState<Record<number, File | null>>({});
  const [fileInputKeys, setFileInputKeys] = useState<Record<number, number>>({});
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [submittingId, setSubmittingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await api.assignments(
        subjectFilter ? Number(subjectFilter) : null,
        statusFilter
      );
      setAssignments(list);
      if (!subjectFilter && statusFilter === 'ALL') {
        const map = new Map<number, string>();
        list.forEach((a) => map.set(a.subjectId, a.subjectName));
        setSubjects(Array.from(map.entries()));
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'API error');
    } finally {
      setLoading(false);
    }
  }, [subjectFilter, statusFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSubmit(assignmentId: number) {
    const file = selectedFiles[assignmentId] || null;
    const note = notes[assignmentId] || '';
    if (!file && !note.trim()) {
      setError(t.attachOrNoteErr);
      return;
    }

    setSubmittingId(assignmentId);
    setError(null);
    setFeedback(null);
    try {
      const sub = await api.submitAssignment(assignmentId, file, note);
      setFeedback(`${t.submittedOk} #${sub.attemptNumber}.`);
      setSelectedFiles((prev) => ({ ...prev, [assignmentId]: null }));
      setFileInputKeys((prev) => ({ ...prev, [assignmentId]: (prev[assignmentId] || 0) + 1 }));
      setNotes((prev) => ({ ...prev, [assignmentId]: '' }));
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Upload error');
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{t.tasksPageTitle}</h1>
          <p className="muted">{t.tasksPageSub}</p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} aria-label={t.colSubject}>
            <option value="">{t.allSubjects}</option>
            {subjects.map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label={t.colStatus}>
            <option value="ALL">{t.allStatuses}</option>
            <option value="NOT_SUBMITTED">{t.statusLabels.NOT_SUBMITTED}</option>
            <option value="SUBMITTED">{t.statusLabels.SUBMITTED}</option>
            <option value="GRADED">{t.statusLabels.GRADED}</option>
            <option value="RETURNED">{t.statusLabels.RETURNED}</option>
            <option value="OVERDUE">{t.statusLabels.OVERDUE}</option>
          </select>
        </div>
      </div>

      {feedback && (
        <div className="card" style={{ borderColor: 'rgba(16,185,129,0.35)', color: '#34D399' }}>
          {feedback}
        </div>
      )}

      {error && (
        <div className="error-box">
          <span>{error}</span>
          <button className="btn" onClick={() => void load()} type="button">{t.retry}</button>
        </div>
      )}

      {loading ? (
        <div className="loading-box">{t.loadingApi}</div>
      ) : assignments.length === 0 ? (
        <div className="card"><p className="muted">{t.emptyTasks}</p></div>
      ) : (
        assignments.map((a) => (
          <article key={a.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div className="muted" style={{ fontSize: '0.76rem' }}>
                  {a.subjectCode} · {a.subjectName} · {a.teacherName}
                </div>
                <h3 style={{ margin: '4px 0' }}>{a.title}</h3>
                <p className="muted">{a.description}</p>
                <div className="muted mono" style={{ fontSize: '0.76rem', marginTop: 6 }}>
                  {t.dueLbl}: {new Date(a.dueAt).toLocaleString(lang === 'kk' ? 'kk-KZ' : 'ru-RU')} · {t.maxScoreLbl}: {a.maxScore} · {t.formatsLbl}: {a.allowedFormats}
                </div>
              </div>
              <span className={`pill ${a.myStatus === 'GRADED' || a.myStatus === 'SUBMITTED' ? 'pill-green' : a.myStatus === 'OVERDUE' ? 'pill-coral' : 'pill-amber'}`}>
                {t.statusLabels[a.myStatus] || a.myStatus}
              </span>
            </div>

            {a.latestSubmission && (
              <div style={{ marginTop: 12, padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <span className="mono" style={{ fontSize: '0.8rem' }}>
                    {t.lastAttemptLbl} #{a.latestSubmission.attemptNumber} · {new Date(a.latestSubmission.submittedAt).toLocaleString(lang === 'kk' ? 'kk-KZ' : 'ru-RU')}
                  </span>
                  {a.latestSubmission.score !== null && (
                    <span className="pill pill-green mono">{t.scoreLbl}: {a.latestSubmission.score} / {a.maxScore}</span>
                  )}
                </div>
                {a.latestSubmission.studentNote && (
                  <p className="muted" style={{ marginTop: 6 }}>{a.latestSubmission.studentNote}</p>
                )}
                {a.latestSubmission.hasFile && (
                  <div style={{ marginTop: 6 }}>
                    <a
                      href={api.submissionFileUrl(a.latestSubmission.id)}
                      style={{ color: '#34D399', fontSize: '0.82rem' }}
                    >
                      {t.downloadFileLbl} ({a.latestSubmission.originalFileName})
                    </a>
                  </div>
                )}
                {a.latestSubmission.teacherComment && (
                  <p className="muted" style={{ marginTop: 6 }}>
                    {t.teacherCommentLbl}: {a.latestSubmission.teacherComment}
                  </p>
                )}
              </div>
            )}

            <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                key={fileInputKeys[a.id] || 0}
                type="file"
                onChange={(e) => setSelectedFiles((prev) => ({ ...prev, [a.id]: e.target.files?.[0] || null }))}
              />
              <input
                className="input"
                style={{ flex: 1, minWidth: 200 }}
                type="text"
                placeholder={t.notePlaceholder}
                value={notes[a.id] || ''}
                onChange={(e) => setNotes((prev) => ({ ...prev, [a.id]: e.target.value }))}
              />
              <button
                className="btn btn-primary"
                type="button"
                disabled={submittingId === a.id}
                onClick={() => void handleSubmit(a.id)}
              >
                {submittingId === a.id ? t.uploading : a.latestSubmission ? t.newAttempt : t.submitWork}
              </button>
            </div>
          </article>
        ))
      )}
    </div>
  );
}
