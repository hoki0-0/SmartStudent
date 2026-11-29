import React, { useState } from 'react';
import { api, ApiError, UserInfo } from '../api/client';
import { DICT, Lang } from '../i18n/translations';

interface Props {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  onLogin: (user: UserInfo) => void;
}

export function LoginPage({ lang, onLangChange, onLogin }: Props) {
  const t = DICT[lang];
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user = await api.login(email, password);
      onLogin(user);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Не удалось выполнить вход. Проверьте подключение к серверу.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div className="brand" style={{ padding: 0 }}>
            <div className="brand-mark mono">S</div>
            <div>
              <strong>SmartStudent</strong>
              <div className="muted" style={{ fontSize: '0.75rem' }}>{t.portalSub}</div>
            </div>
          </div>
          <div className="lang-switch">
            <button className={`lang-btn ${lang === 'kk' ? 'active' : ''}`} onClick={() => onLangChange('kk')} type="button">ҚАЗ</button>
            <button className={`lang-btn ${lang === 'ru' ? 'active' : ''}`} onClick={() => onLangChange('ru')} type="button">РУС</button>
          </div>
        </div>

        <h1 style={{ fontSize: '1.35rem', marginBottom: 6 }}>{t.loginTitle}</h1>
        <p className="muted" style={{ marginBottom: 18 }}>{t.loginSub}</p>

        {error && (
          <div className="error-box" style={{ marginBottom: 14 }}>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label className="field">
            {t.emailLbl}
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@arqa.edu.kz"
              required
              autoComplete="username"
            />
          </label>
          <label className="field">
            {t.passLbl}
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.passPh}
              required
              autoComplete="current-password"
            />
          </label>
          <button className="btn btn-primary" style={{ width: '100%' }} type="submit" disabled={loading}>
            {loading ? t.checking : t.loginBtn}
          </button>
        </form>
      </div>
    </div>
  );
}
