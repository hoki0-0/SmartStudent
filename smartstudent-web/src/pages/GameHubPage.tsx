import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError, DuelResultDto, GameHubSummaryDto } from '../api/client';
import { DICT, Lang } from '../i18n/translations';

interface Props {
  lang: Lang;
}

const DUEL_QUESTIONS = [
  {
    qRu: 'Что делает оператор // в Python?',
    qKk: 'Python-дағы // операторы не істейді?',
    optsRu: ['Целочисленное деление', 'Возведение в степень', 'Остаток от деления', 'Комментарий'],
    optsKk: ['Бүтін санды бөлу', 'Дәрежеге шығару', 'Бөлу қалдығы', 'Түсініктеме'],
    a: 0,
  },
  {
    qRu: 'Какая команда SQL убирает дубликаты в SELECT?',
    qKk: 'SELECT нәтижесінде қайталануларды қай SQL сөзі алып тастайды?',
    optsRu: ['UNIQUE', 'DISTINCT', 'GROUP', 'FILTER'],
    optsKk: ['UNIQUE', 'DISTINCT', 'GROUP', 'FILTER'],
    a: 1,
  },
  {
    qRu: 'Какой HTTP-статус означает «Доступ запрещён»?',
    qKk: '«Қолжетімділікке тыйым салынған» HTTP мәртебесі қайсысы?',
    optsRu: ['200', '401', '403', '429'],
    optsKk: ['200', '401', '403', '429'],
    a: 2,
  },
  {
    qRu: 'Чему равна производная функции x²?',
    qKk: 'x² функциясының туындысы неге тең?',
    optsRu: ['x', '2x', 'x²', '2'],
    optsKk: ['x', '2x', 'x²', '2'],
    a: 1,
  },
  {
    qRu: 'Зачем нужен флаг HttpOnly у cookie сессии?',
    qKk: 'Сессия cookie-індегі HttpOnly жалаушасы не үшін қажет?',
    optsRu: ['Ускоряет рендер', 'Запрещает чтение cookie из JS (защита от XSS)', 'Отключает HTTPS', 'Сжимает JSON'],
    optsKk: ['Рендерді жылдамдатады', 'JS арқылы cookie оқуға тыйым салады (XSS қорғанысы)', 'HTTPS өшіреді', 'JSON сығады'],
    a: 1,
  },
];

export function GameHubPage({ lang }: Props) {
  const t = DICT[lang];
  const [summary, setSummary] = useState<GameHubSummaryDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [inDuel, setInDuel] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [secLeft, setSecLeft] = useState(30);
  const [duelResult, setDuelResult] = useState<DuelResultDto | null>(null);
  const [busy, setBusy] = useState(false);
  const finishingRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setSummary(await api.gameHubSummary());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Game Hub API unavailable');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const finishDuel = useCallback(async (finalCorrect: number) => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    setInDuel(false);
    setBusy(true);
    setError(null);
    try {
      const res = await api.completeDuel(finalCorrect, DUEL_QUESTIONS.length);
      setDuelResult(res);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'API error');
    } finally {
      setBusy(false);
    }
  }, [load]);

  useEffect(() => {
    if (!inDuel) return;
    if (secLeft <= 0) {
      void finishDuel(correct);
      return;
    }
    const timer = window.setTimeout(() => setSecLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [inDuel, secLeft, correct, finishDuel]);

  function startDuel() {
    finishingRef.current = false;
    setDuelResult(null);
    setNotice(null);
    setQIdx(0);
    setCorrect(0);
    setSecLeft(30);
    setInDuel(true);
  }

  function answerOption(idx: number) {
    if (finishingRef.current) return;
    const nextCorrect = correct + (idx === DUEL_QUESTIONS[qIdx].a ? 1 : 0);
    setCorrect(nextCorrect);
    if (qIdx + 1 >= DUEL_QUESTIONS.length) {
      void finishDuel(nextCorrect);
    } else {
      setQIdx((i) => i + 1);
    }
  }

  async function handleBuy(code: string) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await api.buyShopItem(code);
      setSummary(updated);
      setNotice(t.ghBoughtNotice);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'API error');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <div className="loading-box">{t.loadingApi}</div>;
  if (!summary) {
    return (
      <div className="error-box">
        <span>{error || 'Game Hub unavailable'}</span>
        <button className="btn" onClick={() => void load()} type="button">{t.retry}</button>
      </div>
    );
  }

  const filledSegs = Math.min(10, Math.max(0, Math.round((summary.profile.xp / 1000) * 10)));
  const currentQ = DUEL_QUESTIONS[qIdx];
  const currentOpts = lang === 'kk' ? currentQ.optsKk : currentQ.optsRu;

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{t.ghTitle}</h1>
          <p className="muted">{t.ghSub}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="pill pill-green mono">LVL {summary.profile.level} · {summary.profile.xp}/1000 XP</span>
          <span className="pill pill-amber mono">{summary.profile.crowns} {t.crownsWord}</span>
        </div>
      </div>

      {error && <div className="error-box"><span>{error}</span></div>}
      {notice && <div className="card" style={{ borderColor: 'var(--accent-border)', color: '#34D399' }}>{notice}</div>}

      <div className="card">
        <div className="xp-segments" style={{ margin: '0 0 12px' }}>
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className={`xp-seg ${i < filledSegs ? 'filled' : ''}`} />
          ))}
        </div>

        {!inDuel ? (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <strong>{t.duelTitle}</strong>
              <p className="muted">{t.duelSub}</p>
              {duelResult && (
                <div style={{ marginTop: 8 }}>
                  <span className={`pill mono ${duelResult.victory ? 'pill-green' : 'pill-amber'}`}>
                    {duelResult.victory ? t.ghVictory : t.ghFinished} · +{duelResult.xpAwarded} XP · +{duelResult.crownsAwarded} {t.crownsWord}
                  </span>
                </div>
              )}
            </div>
            <button className="btn btn-primary" disabled={busy} onClick={startDuel} type="button">
              {t.ghStartDuel}
            </button>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span className="pill mono">{qIdx + 1} / {DUEL_QUESTIONS.length}</span>
              <span className="pill pill-amber mono">{secLeft}s</span>
            </div>
            <h3 style={{ marginBottom: 12 }}>
              {lang === 'kk' ? currentQ.qKk : currentQ.qRu}
            </h3>
            <div className="grid-2">
              {currentOpts.map((opt, idx) => (
                <button key={opt} className="quiz-opt" onClick={() => answerOption(idx)} type="button">
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid-2">
        <section className="card">
          <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>{t.ghShopTitle}</h2>
          {summary.shopItems.map((item) => (
            <div
              key={item.code}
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
                <strong>{lang === 'kk' ? item.nameKk : item.nameRu}</strong>
                <div className="muted" style={{ fontSize: '0.78rem' }}>{lang === 'kk' ? item.descKk : item.descRu}</div>
              </div>
              <button
                className="btn btn-primary mono"
                disabled={busy || summary.profile.crowns < item.priceCrowns}
                onClick={() => void handleBuy(item.code)}
                type="button"
              >
                {item.priceCrowns} {t.crownsShort} · {t.ghBuy}
              </button>
            </div>
          ))}
        </section>

        <div>
          <section className="card">
            <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>{t.ghLeaderboard}</h2>
            {summary.leaderboard.map((row) => (
              <div
                key={row.userId}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '9px 12px',
                  borderRadius: 9,
                  background: row.currentUser ? 'var(--accent-soft)' : 'var(--surface-2)',
                  border: `1px solid ${row.currentUser ? 'var(--accent-border)' : 'var(--border)'}`,
                  marginBottom: 7,
                }}
              >
                <span>
                  <strong className="mono" style={{ marginRight: 8 }}>#{row.rank}</strong>
                  {row.fullName}
                </span>
                <span className="mono" style={{ fontSize: '0.8rem' }}>LVL {row.level} · {row.xp} XP</span>
              </div>
            ))}
          </section>

          <section className="card">
            <h2 style={{ fontSize: '1rem', marginBottom: 10 }}>{t.ghMyPurchases}</h2>
            {summary.purchases.length === 0 ? (
              <p className="muted">{t.ghNoPurchases}</p>
            ) : (
              summary.purchases.map((p) => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border)', fontSize: '0.84rem' }}>
                  <span>{p.itemName}</span>
                  <span className="mono muted">−{p.priceCrowns} {t.crownsShort}</span>
                </div>
              ))
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
