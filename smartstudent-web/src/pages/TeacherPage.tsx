import { useCallback, useEffect, useState } from 'react';
import { api, ApiError, SubmissionDto, TeacherJournalStudentDto, TeacherOfferingDto } from '../api/client';

export function TeacherPage() {
  const [offerings, setOfferings] = useState<TeacherOfferingDto[]>([]);
  const [selectedOfferingId, setSelectedOfferingId] = useState<number | null>(null);
  const [journal, setJournal] = useState<TeacherJournalStudentDto[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (offId: number | null) => {
    setLoading(true);
    setError(null);
    try {
      const offs = await api.teacherOfferings();
      setOfferings(offs);
      const activeId = offId ?? offs[0]?.id ?? null;
      setSelectedOfferingId(activeId);
      if (activeId) {
        const [j, s] = await Promise.all([
          api.teacherOfferingJournal(activeId),
          api.teacherSubmissions(activeId),
        ]);
        setJournal(j);
        setSubmissions(s);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ошибка загрузки данных преподавателя.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(selectedOfferingId);
  }, [load, selectedOfferingId]);

  async function quickGrade(sub: SubmissionDto) {
    try {
      await api.teacherGradeSubmission(sub.id, 95, 'Проверено преподавателем', 'GRADED');
      await load(selectedOfferingId);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ошибка выставления оценки.');
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Кабинет преподавателя</h1>
          <p className="muted">Отображаются только назначенные вам курсы и группы.</p>
        </div>
        <select
          value={selectedOfferingId ?? ''}
          onChange={(e) => setSelectedOfferingId(Number(e.target.value))}
          aria-label="Курс и группа"
        >
          {offerings.map((o) => (
            <option key={o.id} value={o.id}>{o.groupCode} · {o.subjectName}</option>
          ))}
        </select>
      </div>

      {error && <div className="error-box"><span>{error}</span></div>}

      {loading ? (
        <div className="loading-box">Загрузка журнала преподавателя...</div>
      ) : (
        <div className="grid-2">
          <section className="card" style={{ overflowX: 'auto' }}>
            <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>Успеваемость группы</h2>
            <table>
              <thead>
                <tr>
                  <th>Студент</th>
                  <th>РК-1</th>
                  <th>РК-2</th>
                  <th>Итог</th>
                  <th>Посещаемость</th>
                </tr>
              </thead>
              <tbody>
                {journal.map((st) => (
                  <tr key={st.enrollmentId}>
                    <td><strong>{st.studentName}</strong></td>
                    <td className="mono">{st.rk1Score}</td>
                    <td className="mono">{st.rk2Score}</td>
                    <td><span className="pill mono">{st.finalScore} · {st.letterGrade}</span></td>
                    <td className="mono">{st.attendance.attendancePercent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="card">
            <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>Очередь сдач</h2>
            {submissions.length === 0 ? (
              <p className="muted">Сдач по этому курсу пока нет.</p>
            ) : (
              submissions.map((sub) => (
                <div key={sub.id} style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--border)', marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong>{sub.studentName} (попытка #{sub.attemptNumber})</strong>
                    <span className={`pill ${sub.status === 'GRADED' ? 'pill-green' : 'pill-amber'}`}>{sub.status}</span>
                  </div>
                  {sub.hasFile && (
                    <div style={{ marginTop: 6 }}>
                      <a href={api.submissionFileUrl(sub.id)} style={{ color: '#34D399', fontSize: '0.82rem' }}>
                        Скачать: {sub.originalFileName}
                      </a>
                    </div>
                  )}
                  {sub.status !== 'GRADED' && (
                    <button className="btn btn-primary" style={{ marginTop: 8 }} onClick={() => void quickGrade(sub)} type="button">
                      Оценить (95)
                    </button>
                  )}
                </div>
              ))
            )}
          </section>
        </div>
      )}
    </div>
  );
}
