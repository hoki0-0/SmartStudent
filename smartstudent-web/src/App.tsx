import { useEffect, useState } from 'react';
import { api, UserInfo } from './api/client';
import { DICT, Lang } from './i18n/translations';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { JournalPage } from './pages/JournalPage';
import { TasksPage } from './pages/TasksPage';
import { GameHubPage } from './pages/GameHubPage';
import { TeacherPage } from './pages/TeacherPage';

type Tab = 'dashboard' | 'journal' | 'tasks' | 'gamehub';

export function App() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [booting, setBooting] = useState(true);
  const [tab, setTab] = useState<Tab>('dashboard');
  const [lang, setLang] = useState<Lang>('ru');
  const t = DICT[lang];

  useEffect(() => {
    api.me()
      .then((u) => setUser(u))
      .catch(() => setUser(null))
      .finally(() => setBooting(false));
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest?.('.card, .bento-card') as HTMLElement | null;
      if (!target) return;
      const r = target.getBoundingClientRect();
      target.style.setProperty('--spot-x', `${e.clientX - r.left}px`);
      target.style.setProperty('--spot-y', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', onMove);
    return () => document.removeEventListener('pointermove', onMove);
  }, []);

  async function handleLogout() {
    try {
      await api.logout();
    } finally {
      setUser(null);
      setTab('dashboard');
    }
  }

  if (booting) {
    return <div className="login-wrap"><div className="loading-box">{t.checking}</div></div>;
  }

  if (!user) {
    return <LoginPage lang={lang} onLangChange={setLang} onLogin={setUser} />;
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark mono">S</div>
          <div>
            <strong>SmartStudent</strong>
            <div className="muted mono" style={{ fontSize: '0.72rem' }}>{user.role}</div>
          </div>
        </div>

        <div style={{ marginBottom: 10 }}>
          <div className="lang-switch">
            <button className={`lang-btn ${lang === 'kk' ? 'active' : ''}`} onClick={() => setLang('kk')} type="button">ҚАЗ</button>
            <button className={`lang-btn ${lang === 'ru' ? 'active' : ''}`} onClick={() => setLang('ru')} type="button">РУС</button>
          </div>
        </div>

        {user.role === 'STUDENT' ? (
          <>
            <button className={`nav-btn ${tab === 'dashboard' ? 'active' : ''}`} onClick={() => setTab('dashboard')} type="button">{t.navDashboard}</button>
            <button className={`nav-btn ${tab === 'journal' ? 'active' : ''}`} onClick={() => setTab('journal')} type="button">{t.navJournal}</button>
            <button className={`nav-btn ${tab === 'tasks' ? 'active' : ''}`} onClick={() => setTab('tasks')} type="button">{t.navTasks}</button>
            <button className={`nav-btn ${tab === 'gamehub' ? 'active' : ''}`} onClick={() => setTab('gamehub')} type="button">{t.navGameHub}</button>
          </>
        ) : (
          <button className="nav-btn active" type="button">{t.navTeacher}</button>
        )}

        <div style={{ marginTop: 'auto', paddingTop: 14, borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: '0.82rem', marginBottom: 8 }}>
            <strong>{user.fullName}</strong>
            <div className="muted">{user.email}</div>
          </div>
          <button className="btn" style={{ width: '100%' }} onClick={() => void handleLogout()} type="button">{t.logout}</button>
        </div>
      </aside>

      <main className="main">
        {user.role === 'STUDENT' ? (
          <>
            {tab === 'dashboard' && <DashboardPage lang={lang} onNavigate={setTab} />}
            {tab === 'journal' && <JournalPage lang={lang} />}
            {tab === 'tasks' && <TasksPage lang={lang} />}
            {tab === 'gamehub' && <GameHubPage lang={lang} />}
          </>
        ) : (
          <TeacherPage lang={lang} />
        )}
      </main>
    </div>
  );
}
