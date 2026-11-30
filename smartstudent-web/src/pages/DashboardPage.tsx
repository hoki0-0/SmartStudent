import { useCallback, useEffect, useState } from 'react';
import { api, ApiError, DashboardDto, ScheduleEntryDto } from '../api/client';
import { DICT, Lang } from '../i18n/translations';

interface Props {
  lang: Lang;
  onNavigate: (tab: 'dashboard' | 'journal' | 'tasks' | 'gamehub') => void;
}

function parseTimeSec(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 3600 + (m || 0) * 60;
}

function formatHHMMSS(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const h = String(Math.floor(safe / 3600)).padStart(2, '0');
  const m = String(Math.floor((safe % 3600) / 60)).padStart(2, '0');
  const s = String(safe % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function computeNextLessonCountdown(entries: ScheduleEntryDto[]): {
  entry: ScheduleEntryDto | null;
  running: boolean;
  remainSec: number;
} {
  if (!entries.length) return { entry: null, running: false, remainSec: 0 };
  const now = new Date();
  const todayDow = now.getDay() === 0 ? 7 : now.getDay();
  const secNow = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  const todaySorted = entries
    .filter((e) => e.dayOfWeek === todayDow)
    .sort((a, b) => parseTimeSec(a.startTime) - parseTimeSec(b.startTime));

  const current = todaySorted.find((e) => secNow >= parseTimeSec(e.startTime) && secNow < parseTimeSec(e.endTime));
  if (current) {
    return { entry: current, running: true, remainSec: parseTimeSec(current.endTime) - secNow };
  }

  const upcomingToday = todaySorted.find((e) => secNow < parseTimeSec(e.startTime));
  if (upcomingToday) {
    return { entry: upcomingToday, running: false, remainSec: parseTimeSec(upcomingToday.startTime) - secNow };
  }

  let bestEntry: ScheduleEntryDto | null = null;
  let bestRemain = Number.POSITIVE_INFINITY;
  for (const e of entries) {
    let dayDiff = (e.dayOfWeek - todayDow + 7) % 7;
    if (dayDiff === 0) dayDiff = 7;
    const remain = dayDiff * 86400 - secNow + parseTimeSec(e.startTime);
    if (remain > 0 && remain < bestRemain) {
      bestRemain = remain;
      bestEntry = e;
    }
  }

  return bestEntry
    ? { entry: bestEntry, running: false, remainSec: bestRemain }
    : { entry: null, running: false, remainSec: 0 };
}

export function DashboardPage({ lang, onNavigate }: Props) {
  const t = DICT[lang];
  const [data, setData] = useState<DashboardDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [, setTick] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const dto = await api.dashboard();
      setData(dto);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'API error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const id = window.setInterval(() => setTick((v) => v + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (loading) return <div className="loading-box">{t.loadingApi}</div>;
  if (error || !data) {
    return (
      <div className="error-box">
        <span>{error || 'API unavailable'}</span>
        <button className="btn" onClick={() => void load()} type="button">{t.retry}</button>
      </div>
    );
  }

  const nextInfo = computeNextLessonCountdown(data.todaySchedule);
  const filledSegs = Math.min(10, Math.max(0, Math.round((data.gameHub.xp / 1000) * 10)));

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{data.user.fullName}</h1>
          <p className="muted">
            {data.user.groupCode ? `${data.user.groupCode}` : ''}
            {data.currentSemester ? ` · ${data.currentSemester.name}` : ''}
          </p>
        </div>
        <button className="btn" onClick={() => onNavigate('journal')} type="button">
          {t.fullSchedule}
        </button>
      </div>

      <div className="student-bento">
        <article className="bento-card bento-next">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className={`pill ${nextInfo.running ? 'pill-green' : 'pill-amber'}`}>
              {nextInfo.running ? t.nextClassNow : t.nextClassSoon}
            </span>
            {nextInfo.entry && (
              <span className="pill mono">
                {t.days[nextInfo.entry.dayOfWeek]} · {nextInfo.entry.room} · {nextInfo.entry.startTime.slice(0, 5)}–{nextInfo.entry.endTime.slice(0, 5)}
              </span>
            )}
          </div>

          <div>
            <h2 style={{ fontSize: '1.45rem', marginBottom: 4 }}>
              {nextInfo.entry ? nextInfo.entry.subjectName : t.noScheduleYet}
            </h2>
            <p className="muted">
              {nextInfo.entry ? `${nextInfo.entry.teacherName} · ${nextInfo.entry.lessonType}` : ''}
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap', paddingTop: 14, borderTop: '1px solid var(--border)' }}>
            <div>
              <div className="muted" style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
                {nextInfo.running ? t.timerToEnd : t.timerToStart}
              </div>
              <div className="bento-timer mono">{formatHHMMSS(nextInfo.remainSec)}</div>
            </div>
            <button className="btn" onClick={() => onNavigate('journal')} type="button">{t.fullSchedule}</button>
          </div>
        </article>

        <div className="bento-side">
          <article className="bento-card" onClick={() => onNavigate('journal')} style={{ cursor: 'pointer' }}>
            <div className="muted" style={{ fontSize: '0.72rem', textTransform: 'uppercase' }}>{t.gpaAtt}</div>
            <div className="mono" style={{ fontSize: '1.42rem', fontWeight: 700, marginTop: 6 }}>
              {Number(data.cumulativeGpa).toFixed(2)} GPA
            </div>
            <div style={{ marginTop: 6 }}>
              <span className="pill pill-green mono">{data.overallAttendancePercent}% ATT</span>
            </div>
          </article>

          <article className="bento-card">
            <div className="muted" style={{ fontSize: '0.72rem', textTransform: 'uppercase' }}>{t.streakTitle}</div>
            <div className="mono" style={{ fontSize: '1.42rem', fontWeight: 700, marginTop: 6 }}>
              {data.gameHub.streakDays} {t.streakDays}
            </div>
            <div className="streak-bars">
              {Array.from({ length: 7 }, (_, i) => (
                <span key={i} className={`streak-bar ${i < Math.min(7, data.gameHub.streakDays) ? 'lit' : ''}`} />
              ))}
            </div>
          </article>

          <article className="bento-card bento-duel">
            <div>
              <strong style={{ display: 'block', fontSize: '0.96rem' }}>{t.duelTitle}</strong>
              <span className="muted" style={{ fontSize: '0.78rem' }}>{t.duelSub}</span>
            </div>
            <button className="btn btn-primary" onClick={() => onNavigate('gamehub')} type="button">
              {t.duelGo}
            </button>
          </article>
        </div>
      </div>

      <div className="grid-2">
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <h2 style={{ fontSize: '0.98rem' }}>{t.xpTitle}</h2>
            <span className="pill pill-green mono">LVL {data.gameHub.level} · {data.gameHub.crowns} {t.crownsShort}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }} className="muted">
            <span>{t.xpNext}</span>
            <strong className="mono" style={{ color: 'var(--text)' }}>{data.gameHub.xp} / 1000 XP</strong>
          </div>
          <div className="xp-segments">
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className={`xp-seg ${i < filledSegs ? 'filled' : ''}`} />
            ))}
          </div>
          <div className="ach-grid">
            <div className="ach-badge">
              <strong style={{ fontSize: '0.76rem' }}>{t.ach1}</strong>
              <span className="muted mono" style={{ fontSize: '0.7rem' }}>{data.overallAttendancePercent}% ATT</span>
            </div>
            <div className="ach-badge">
              <strong style={{ fontSize: '0.76rem' }}>{t.ach2}</strong>
              <span className="muted mono" style={{ fontSize: '0.7rem' }}>GPA {Number(data.cumulativeGpa).toFixed(2)}</span>
            </div>
            <div className="ach-badge">
              <strong style={{ fontSize: '0.76rem' }}>{t.ach3}</strong>
              <span className="muted mono" style={{ fontSize: '0.7rem' }}>{data.gameHub.streakDays} {t.streakDays}</span>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="page-head" style={{ marginBottom: 12 }}>
            <h2 style={{ fontSize: '0.98rem' }}>{t.upcomingTasks} ({data.pendingAssignmentsCount})</h2>
            <button className="btn" onClick={() => onNavigate('tasks')} type="button">{t.allTasks}</button>
          </div>
          {data.upcomingAssignments.length === 0 ? (
            <p className="muted">{t.noTasksShort}</p>
          ) : (
            data.upcomingAssignments.slice(0, 3).map((a) => (
              <div
                key={a.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                  marginBottom: 8,
                }}
              >
                <div>
                  <div className="muted" style={{ fontSize: '0.73rem' }}>{a.subjectName}</div>
                  <strong style={{ fontSize: '0.88rem' }}>{a.title}</strong>
                </div>
                <span className={`pill mono ${a.myStatus === 'GRADED' || a.myStatus === 'SUBMITTED' ? 'pill-green' : a.myStatus === 'OVERDUE' ? 'pill-coral' : 'pill-amber'}`}>
                  {t.statusLabels[a.myStatus] || a.myStatus}
                </span>
              </div>
            ))
          )}
        </section>
      </div>

      <section className="card">
        <h2 style={{ fontSize: '0.98rem', marginBottom: 10 }}>{t.announcements}</h2>
        {data.announcements.length === 0 ? (
          <p className="muted">{t.noAnnouncements}</p>
        ) : (
          data.announcements.map((an) => (
            <div key={an.id} style={{ padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <strong>{an.title}</strong>
                <span className="muted">{an.subjectName} · {an.authorName}</span>
              </div>
              <p className="muted" style={{ marginTop: 3 }}>{an.body}</p>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
