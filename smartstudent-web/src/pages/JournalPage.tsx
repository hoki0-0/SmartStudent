import { useCallback, useEffect, useState } from 'react';
import {
  api,
  ApiError,
  JournalRowDto,
  ScheduleEntryDto,
  SemesterDto,
  StudyPlanItemDto,
  TranscriptDto,
} from '../api/client';
import { DICT, Lang } from '../i18n/translations';

type SubTab = 'journal' | 'schedule' | 'transcript' | 'iup';

export function JournalPage({ lang }: { lang: Lang }) {
  const t = DICT[lang];
  const DAY_NAMES = t.days;
  const [tab, setTab] = useState<SubTab>('journal');
  const [semesters, setSemesters] = useState<SemesterDto[]>([]);
  const [semesterId, setSemesterId] = useState<number | null>(null);
  const [week, setWeek] = useState<number>(1);

  const [journal, setJournal] = useState<JournalRowDto[]>([]);
  const [schedule, setSchedule] = useState<ScheduleEntryDto[]>([]);
  const [transcript, setTranscript] = useState<TranscriptDto | null>(null);
  const [studyPlan, setStudyPlan] = useState<StudyPlanItemDto[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSemesters = useCallback(async () => {
    const sems = await api.semesters();
    setSemesters(sems);
    const current = sems.find((s) => s.current) || sems[0];
    if (current && semesterId === null) {
      setSemesterId(current.id);
    }
    return current?.id ?? null;
  }, [semesterId]);

  const loadData = useCallback(async (targetSemId: number | null, targetWeek: number) => {
    setLoading(true);
    setError(null);
    try {
      const [j, sch, tr, iup] = await Promise.all([
        api.journal(targetSemId),
        api.schedule(targetSemId, targetWeek),
        api.transcript(),
        api.studyPlan(targetSemId),
      ]);
      setJournal(j);
      setSchedule(sch);
      setTranscript(tr);
      setStudyPlan(iup);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ошибка загрузки учебных данных.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const initialSem = semesterId ?? (await loadSemesters());
        if (active) await loadData(initialSem, week);
      } catch (err) {
        if (active) {
          setError(err instanceof ApiError ? err.message : 'API недоступен.');
          setLoading(false);
        }
      }
    })();
    return () => { active = false; };
  }, [semesterId, week, loadSemesters, loadData]);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{t.journalPageTitle}</h1>
          <p className="muted">{t.journalPageSub}</p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            value={semesterId ?? ''}
            onChange={(e) => setSemesterId(e.target.value ? Number(e.target.value) : null)}
            aria-label="Семестр"
          >
            {semesters.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>

          {tab === 'schedule' && (
            <select value={week} onChange={(e) => setWeek(Number(e.target.value))} aria-label="Учебная неделя">
              {Array.from({ length: 15 }, (_, i) => i + 1).map((w) => (
                <option key={w} value={w}>Неделя {w} ({w % 2 === 0 ? 'чётн.' : 'нечётн.'})</option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="tabs" style={{ marginBottom: 16 }}>
        <button className={`tab ${tab === 'journal' ? 'active' : ''}`} onClick={() => setTab('journal')} type="button">{t.tabJournal}</button>
        <button className={`tab ${tab === 'schedule' ? 'active' : ''}`} onClick={() => setTab('schedule')} type="button">{t.tabSchedule}</button>
        <button className={`tab ${tab === 'transcript' ? 'active' : ''}`} onClick={() => setTab('transcript')} type="button">{t.tabTranscript}</button>
        <button className={`tab ${tab === 'iup' ? 'active' : ''}`} onClick={() => setTab('iup')} type="button">{t.tabIup}</button>
      </div>

      {error && (
        <div className="error-box">
          <span>{error}</span>
          <button className="btn" onClick={() => void loadData(semesterId, week)} type="button">Повторить</button>
        </div>
      )}

      {loading ? (
        <div className="loading-box">Загрузка данных из API...</div>
      ) : (
        <>
          {tab === 'journal' && (
            <div className="card" style={{ overflowX: 'auto' }}>
              {journal.length === 0 ? (
                <p className="muted">Записей в журнале за выбранный семестр нет.</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Предмет</th>
                      <th>Преподаватель</th>
                      <th>РК-1</th>
                      <th>РК-2</th>
                      <th>Экзамен</th>
                      <th>Итог</th>
                      <th>Посещаемость</th>
                    </tr>
                  </thead>
                  <tbody>
                    {journal.map((r) => (
                      <tr key={r.enrollmentId}>
                        <td>
                          <strong>{r.subjectName}</strong>
                          <div className="muted mono" style={{ fontSize: '0.73rem' }}>{r.subjectCode} · {r.credits} кр.</div>
                        </td>
                        <td>{r.teacherName}</td>
                        <td className="mono">{r.rk1Score}</td>
                        <td className="mono">{r.rk2Score}</td>
                        <td className="mono">{r.examScore ?? '—'}</td>
                        <td>
                          <span className={`pill mono ${r.finalScore >= 90 ? 'pill-green' : r.finalScore >= 70 ? '' : 'pill-coral'}`}>
                            {r.finalScore} · {r.letterGrade}
                          </span>
                        </td>
                        <td className="mono">
                          {r.attendance.attendancePercent}% ({r.attendance.presentCount + r.attendance.lateCount}/{r.attendance.totalLessons})
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === 'schedule' && (
            <div className="card" style={{ overflowX: 'auto' }}>
              {schedule.length === 0 ? (
                <p className="muted">Нет занятий для выбранного семестра и недели.</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>День</th>
                      <th>Время</th>
                      <th>Предмет</th>
                      <th>Тип</th>
                      <th>Аудитория</th>
                      <th>Преподаватель</th>
                    </tr>
                  </thead>
                  <tbody>
                    {schedule.map((s) => (
                      <tr key={s.id}>
                        <td><strong>{DAY_NAMES[s.dayOfWeek] || s.dayOfWeek}</strong></td>
                        <td className="mono">{s.startTime.slice(0, 5)}–{s.endTime.slice(0, 5)}</td>
                        <td>{s.subjectName}</td>
                        <td><span className="pill">{s.lessonType}</span></td>
                        <td className="mono">{s.room}</td>
                        <td>{s.teacherName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === 'transcript' && transcript && (
            <div>
              <div className="card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <strong>{transcript.studentName}</strong>
                  <div className="muted">Группа: {transcript.groupCode || '—'} · Билет: {transcript.studentCardNumber || '—'}</div>
                </div>
                <div className="mono" style={{ textAlign: 'right' }}>
                  <div>Всего кредитов: <strong>{transcript.totalCredits}</strong></div>
                  <div style={{ color: '#34D399' }}>GPA: <strong>{Number(transcript.cumulativeGpa).toFixed(2)}</strong></div>
                </div>
              </div>
              {transcript.semesters.map((sem) => (
                <div key={sem.semesterId} className="card" style={{ overflowX: 'auto' }}>
                  <div className="page-head" style={{ marginBottom: 10 }}>
                    <h3 style={{ fontSize: '0.96rem' }}>{sem.semesterName}</h3>
                    <span className="pill mono">Кредиты: {sem.totalCredits} · GPA: {Number(sem.semesterGpa).toFixed(2)}</span>
                  </div>
                  <table>
                    <thead>
                      <tr>
                        <th>Код</th>
                        <th>Дисциплина</th>
                        <th>Кредиты</th>
                        <th>Итог</th>
                        <th>Буква</th>
                        <th>Балл GPA</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sem.courses.map((c) => (
                        <tr key={c.subjectCode}>
                          <td className="mono">{c.subjectCode}</td>
                          <td><strong>{c.subjectName}</strong></td>
                          <td className="mono">{c.credits}</td>
                          <td className="mono">{c.finalScore}</td>
                          <td><span className="pill mono">{c.letterGrade}</span></td>
                          <td className="mono">{Number(c.gpaPoints).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}

          {tab === 'iup' && (
            <div className="card" style={{ overflowX: 'auto' }}>
              {studyPlan.length === 0 ? (
                <p className="muted">Индивидуальный учебный план за выбранный семестр пуст.</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Код</th>
                      <th>Дисциплина</th>
                      <th>Кредиты</th>
                      <th>Тип</th>
                      <th>Статус</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studyPlan.map((p) => (
                      <tr key={p.id}>
                        <td className="mono">{p.subjectCode}</td>
                        <td><strong>{p.subjectName}</strong></td>
                        <td className="mono">{p.credits}</td>
                        <td><span className="pill">{p.planType}</span></td>
                        <td><span className={`pill ${p.status === 'COMPLETED' ? 'pill-green' : 'pill-amber'}`}>{p.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
