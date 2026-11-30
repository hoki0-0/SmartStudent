import { useCallback, useEffect, useState } from 'react';
import { api, ApiError, SubmissionDto, TeacherJournalStudentDto, TeacherOfferingDto } from '../api/client';
import { DICT, Lang } from '../i18n/translations';

interface GradeDraft {
  rk1: string;
  rk2: string;
  exam: string;
}

export function TeacherPage({ lang }: { lang: Lang }) {
  const t = DICT[lang];
  const [offerings, setOfferings] = useState<TeacherOfferingDto[]>([]);
  const [selectedOfferingId, setSelectedOfferingId] = useState<number | null>(null);
  const [journal, setJournal] = useState<TeacherJournalStudentDto[]>([]);
  const [gradeDrafts, setGradeDrafts] = useState<Record<number, GradeDraft>>({});
  const [submissions, setSubmissions] = useState<SubmissionDto[]>([]);
  const [subScores, setSubScores] = useState<Record<number, string>>({});
  const [subComments, setSubComments] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.teacherOfferings()
      .then((offs) => {
        if (!active) return;
        setOfferings(offs);
        setSelectedOfferingId(offs[0]?.id ?? null);
        if (offs.length === 0) setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof ApiError ? err.message : 'API error');
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const loadOfferingDetails = useCallback(async (offId: number) => {
    setLoading(true);
    setError(null);
    try {
      const [j, s] = await Promise.all([
        api.teacherOfferingJournal(offId),
        api.teacherSubmissions(offId),
      ]);
      setJournal(j);
      const drafts: Record<number, GradeDraft> = {};
      j.forEach((st) => {
        drafts[st.enrollmentId] = {
          rk1: String(st.rk1Score),
          rk2: String(st.rk2Score),
          exam: st.examScore !== null ? String(st.examScore) : '',
        };
      });
      setGradeDrafts(drafts);

      setSubmissions(s);
      setSubScores((prev) => {
        const next = { ...prev };
        s.forEach((sub) => {
          if (next[sub.id] === undefined) {
            next[sub.id] = sub.score !== null ? String(sub.score) : '95';
          }
        });
        return next;
      });
      setSubComments((prev) => {
        const next = { ...prev };
        s.forEach((sub) => {
          if (next[sub.id] === undefined) {
            next[sub.id] = sub.teacherComment ?? '';
          }
        });
        return next;
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'API error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedOfferingId !== null) {
      void loadOfferingDetails(selectedOfferingId);
    }
  }, [selectedOfferingId, loadOfferingDetails]);

  async function saveStudentGrade(enrollmentId: number) {
    const draft = gradeDrafts[enrollmentId];
    if (!draft) return;
    const rk1 = Math.min(100, Math.max(0, Number(draft.rk1) || 0));
    const rk2 = Math.min(100, Math.max(0, Number(draft.rk2) || 0));
    const exam = draft.exam.trim() === '' ? null : Math.min(100, Math.max(0, Number(draft.exam) || 0));

    setBusyId(enrollmentId);
    setError(null);
    setNotice(null);
    try {
      await api.teacherUpdateGrade(enrollmentId, rk1, rk2, exam);
      setNotice(t.teacherSavedNotice);
      if (selectedOfferingId !== null) await loadOfferingDetails(selectedOfferingId);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'API error');
    } finally {
      setBusyId(null);
    }
  }

  async function handleGradeSubmission(sub: SubmissionDto, status: 'GRADED' | 'RETURNED') {
    const rawScore = Number(subScores[sub.id]);
    const score = Number.isFinite(rawScore) ? Math.max(0, Math.min(1000, Math.round(rawScore))) : 0;
    const comment = (subComments[sub.id] || '').trim();

    setBusyId(sub.id);
    setError(null);
    setNotice(null);
    try {
      await api.teacherGradeSubmission(sub.id, score, comment, status);
      if (selectedOfferingId !== null) await loadOfferingDetails(selectedOfferingId);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'API error');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{t.teacherTitle}</h1>
          <p className="muted">{t.teacherSub}</p>
        </div>
        <select
          value={selectedOfferingId ?? ''}
          onChange={(e) => setSelectedOfferingId(Number(e.target.value))}
          aria-label="Course"
        >
          {offerings.map((o) => (
            <option key={o.id} value={o.id}>{o.groupCode} · {o.subjectName}</option>
          ))}
        </select>
      </div>

      {error && <div className="error-box"><span>{error}</span></div>}
      {notice && <div className="card" style={{ borderColor: 'var(--accent-border)', color: '#34D399' }}>{notice}</div>}

      {loading ? (
        <div className="loading-box">{t.loadingApi}</div>
      ) : (
        <div className="grid-2">
          <section className="card" style={{ overflowX: 'auto' }}>
            <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>{t.teacherGroupGrades}</h2>
            <table>
              <thead>
                <tr>
                  <th>{t.teacherStudentCol}</th>
                  <th>РК-1</th>
                  <th>РК-2</th>
                  <th>{t.colExam}</th>
                  <th>{t.colFinal}</th>
                  <th>{t.colAttendance}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {journal.map((st) => {
                  const d = gradeDrafts[st.enrollmentId] || { rk1: '0', rk2: '0', exam: '' };
                  return (
                    <tr key={st.enrollmentId}>
                      <td><strong>{st.studentName}</strong></td>
                      <td>
                        <input
                          className="input mono"
                          style={{ width: 64, padding: '5px 7px' }}
                          type="number"
                          min={0}
                          max={100}
                          value={d.rk1}
                          onChange={(e) => setGradeDrafts((p) => ({ ...p, [st.enrollmentId]: { ...d, rk1: e.target.value } }))}
                        />
                      </td>
                      <td>
                        <input
                          className="input mono"
                          style={{ width: 64, padding: '5px 7px' }}
                          type="number"
                          min={0}
                          max={100}
                          value={d.rk2}
                          onChange={(e) => setGradeDrafts((p) => ({ ...p, [st.enrollmentId]: { ...d, rk2: e.target.value } }))}
                        />
                      </td>
                      <td>
                        <input
                          className="input mono"
                          style={{ width: 64, padding: '5px 7px' }}
                          type="number"
                          min={0}
                          max={100}
                          placeholder="—"
                          value={d.exam}
                          onChange={(e) => setGradeDrafts((p) => ({ ...p, [st.enrollmentId]: { ...d, exam: e.target.value } }))}
                        />
                      </td>
                      <td><span className="pill mono">{st.finalScore} · {st.letterGrade}</span></td>
                      <td className="mono">{st.attendance.attendancePercent}%</td>
                      <td>
                        <button
                          className="btn btn-primary"
                          style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                          disabled={busyId === st.enrollmentId}
                          onClick={() => void saveStudentGrade(st.enrollmentId)}
                          type="button"
                        >
                          {t.teacherSaveBtn}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          <section className="card">
            <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>{t.teacherQueue}</h2>
            {submissions.length === 0 ? (
              <p className="muted">{t.teacherNoSubs}</p>
            ) : (
              submissions.map((sub) => (
                <div key={sub.id} style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)', marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                    <strong>{sub.studentName} ({t.teacherAttempt} #{sub.attemptNumber})</strong>
                    <span className={`pill ${sub.status === 'GRADED' ? 'pill-green' : 'pill-amber'}`}>
                      {t.statusLabels[sub.status] || sub.status}
                    </span>
                  </div>
                  {sub.studentNote && <p className="muted" style={{ marginTop: 6 }}>{sub.studentNote}</p>}
                  {sub.hasFile && (
                    <div style={{ marginTop: 6 }}>
                      <a href={api.submissionFileUrl(sub.id)} style={{ color: '#34D399', fontSize: '0.82rem' }}>
                        {t.teacherDownload}: {sub.originalFileName}
                      </a>
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10, alignItems: 'center' }}>
                    <input
                      className="input mono"
                      style={{ width: 78, padding: '6px 8px' }}
                      type="number"
                      min={0}
                      max={1000}
                      value={subScores[sub.id] ?? '95'}
                      onChange={(e) => setSubScores((p) => ({ ...p, [sub.id]: e.target.value }))}
                    />
                    <input
                      className="input"
                      style={{ flex: 1, minWidth: 150, padding: '6px 10px' }}
                      type="text"
                      placeholder={t.teacherCommentPh}
                      value={subComments[sub.id] ?? ''}
                      onChange={(e) => setSubComments((p) => ({ ...p, [sub.id]: e.target.value }))}
                    />
                    <button
                      className="btn btn-primary"
                      disabled={busyId === sub.id}
                      onClick={() => void handleGradeSubmission(sub, 'GRADED')}
                      type="button"
                    >
                      {t.teacherGradeBtn}
                    </button>
                    <button
                      className="btn"
                      disabled={busyId === sub.id}
                      onClick={() => void handleGradeSubmission(sub, 'RETURNED')}
                      type="button"
                    >
                      {t.teacherReturnBtn}
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
      )}
    </div>
  );
}
