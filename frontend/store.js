// ==================== SMARTSTUDENT SHARED DATA STORE + SPRING BOOT API BRIDGE ====================
// Единый слой хранения и синхронизации с Spring Boot backend (index.html, teacher.html, gamehub.html)
// При работе через http://localhost:8080 все данные идут через реальный сервер и БД;
// при открытии оффлайн (APK / file://) автоматически включается автономный кэш.

window.SmartStore = (function () {
  const KEYS = {
    USER: 'smartstudent_current_user',
    API_BASE: 'smartstudent_api_base',
    TASKS: 'smartstudent_tasks_v3',
    SUBMISSIONS: 'smartstudent_submissions_v2',
    ANNOUNCEMENTS: 'smartstudent_announcements_v3',
    SCROLLS: 'smartstudent_scrolls_v2',
    TEACHER_GROUPS: 'smartstudent_teacher_groups_v2',
    TEACHER_OFFERINGS: 'smartstudent_teacher_offerings_v1',
    TEACHER_GOLD: 'smartstudent_teacher_gold_v2',
    SERVER_JOURNAL: 'smartstudent_server_journal_v1',
    SERVER_SCHEDULE: 'smartstudent_server_schedule_v1',
    SERVER_LEADERBOARD: 'smartstudent_server_lb_v1',
    ALERTS: 'smartstudent_alerts_v1',
    ATT_SESSION: 'smartstudent_att_session_v1',
    THEME: 'smartstudent-theme',
    LANG: 'smartstudent_lang',
  };

  // Запасные аккаунты для оффлайн-режима (APK без сервера)
  const ACCOUNTS = [
    { email: 'nurbi@arqa.edu.kz', pass: 'Student123!', altPass: '1234', role: 'student', name: 'Нұрби Шамшиден', group: '2ПО-225', course: '2-курс', gpa: 3.85, cardNumber: 'ARQA-2026-0148' },
    { email: 'aidana@arqa.edu.kz', pass: 'Student123!', altPass: '1234', role: 'student', name: 'Айдана Сәрсен', group: 'IT-24-2', course: '2-курс', gpa: 3.80, cardNumber: 'ARQA-2026-0210' },
    { email: 'alikhan@arqa.edu.kz', pass: 'Student123!', altPass: '1234', role: 'student', name: 'Әлихан Болат', group: '2ПО-225', course: '2-курс', gpa: 3.10, cardNumber: 'ARQA-2026-0149' },
    { email: 'teacher@arqa.edu.kz', pass: 'Teacher123!', altPass: 'admin', role: 'teacher', name: 'Данияр Әбілов', group: 'IT кафедрасы', title: 'ағай' },
    { email: 'omarova@arqa.edu.kz', pass: 'Teacher123!', altPass: 'math123', role: 'teacher', name: 'Айсұлу Омарова', group: 'Математика кафедрасы', title: 'апай' },
  ];

  const DEFAULT_GROUPS = {
    '2ПО-225': [
      { id: 1, enrollmentId: 1, name: 'Нұрби Шамшиден', email: 'nurbi@arqa.edu.kz', att: 'p', l1: 94, l2: 96, rk: 95 },
      { id: 2, enrollmentId: 5, name: 'Әлихан Болат', email: 'alikhan@arqa.edu.kz', att: 'l', l1: 64, l2: 68, rk: 66 },
    ],
    'IT-24-2': [
      { id: 11, enrollmentId: 7, name: 'Айдана Сәрсен', email: 'aidana@arqa.edu.kz', att: 'p', l1: 93, l2: 95, rk: 94 },
    ],
  };

  const DEFAULT_TASKS = [
    {
      id: 1,
      subject: 'Бағдарламалау негіздері (Python)',
      subjectRu: 'Основы программирования (Python)',
      title: 'Лабораторная №4: Списки, словари и генераторы',
      titleRu: 'Лабораторная №4: Списки, словари и генераторы',
      due: '4 күн ішінде',
      dueRu: 'Через 4 дня',
      format: 'PY,PDF,ZIP,TXT',
      daysLeft: '4 күн қалды',
      daysLeftRu: 'Осталось 4 дня',
      status: 'open',
      fileName: '',
    },
    {
      id: 2,
      subject: 'Дерекқорлар (SQL)',
      subjectRu: 'Базы данных (SQL)',
      title: 'Практическая №3: Нормализация и JOIN-запросы',
      titleRu: 'Практическая №3: Нормализация и JOIN-запросы',
      due: '6 күн ішінде',
      dueRu: 'Через 6 дней',
      format: 'SQL,PDF,TXT,ZIP',
      daysLeft: '6 күн қалды',
      daysLeftRu: 'Осталось 6 дней',
      status: 'open',
      fileName: '',
    },
    {
      id: 3,
      subject: 'Жоғары математика',
      subjectRu: 'Высшая математика',
      title: 'Расчётная работа: Производные и пределы',
      titleRu: 'Расчётная работа: Производные и пределы',
      due: '2 күн ішінде',
      dueRu: 'Через 2 дня',
      format: 'PDF,DOCX',
      daysLeft: '2 күн қалды',
      daysLeftRu: 'Осталось 2 дня',
      status: 'open',
      fileName: '',
    },
  ];

  const DEFAULT_SUBMISSIONS = [
    {
      id: 201,
      student: 'Әлихан Болат',
      email: 'alikhan@arqa.edu.kz',
      group: '2ПО-225',
      task: 'Лабораторная №4: Списки, словари и генераторы',
      code: 'Загрузил решение лабы №4',
      graded: false,
      score: '',
      comment: '',
      hasFile: false,
      fileUrl: '',
    },
  ];

  const DEFAULT_ANNOUNCEMENTS = [
    {
      id: 1,
      title: 'Рубежный контроль РК-2 на следующей неделе',
      titleRu: 'Рубежный контроль РК-2 на следующей неделе',
      body: 'Просьба сдать все лабораторные работы по Python и SQL до пятницы 18:00.',
      bodyRu: 'Просьба сдать все лабораторные работы по Python и SQL до пятницы 18:00.',
      date: '29.11.2026',
      author: 'Данияр Әбілов',
    },
    {
      id: 2,
      title: 'Консультации перед сессией',
      titleRu: 'Консультации перед сессией',
      body: 'Дополнительные Office Hours по высшей математике проходят по средам в 15:00, каб. A-212.',
      bodyRu: 'Дополнительные Office Hours по высшей математике проходят по средам в 15:00, каб. A-212.',
      date: '28.11.2026',
      author: 'Айсұлу Омарова',
    },
  ];

  const DEFAULT_SCROLLS = [
    { id: 301, student: 'Айдана Сәрсен', email: 'aidana@arqa.edu.kz', task: 'Python: тізімдер мен циклдер (+24с)', status: 'pending' },
    { id: 302, student: 'Әлихан Болат', email: 'alikhan@arqa.edu.kz', task: 'Дерекқорлар SQL: №3 лаба (+24с)', status: 'pending' },
  ];

  const DEFAULT_GAMEHUB = {
    xp: 680,
    lvl: 7,
    gold: 120,
    claimedQuests: [],
    duelDone: false,
    joinedTournaments: [],
    boughtItems: [],
    hasGoldFrame: false,
  };

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return structuredClone(fallback);
      return JSON.parse(raw);
    } catch {
      return structuredClone(fallback);
    }
  }

  function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ==================== LOW-LEVEL HTTP + CSRF CLIENT (WEB + CAPACITOR APK) ====================
  const DEFAULT_CLOUD_URL = 'https://smartstudent-0iv8.onrender.com';
  const IS_CAPACITOR = typeof window !== 'undefined' && (
    Boolean(window.Capacitor) ||
    window.location.protocol === 'capacitor:' ||
    (window.location.hostname === 'localhost' && !window.location.port)
  );
  const IS_WEB_HTTP = typeof window !== 'undefined' && window.location.protocol.startsWith('http') && !IS_CAPACITOR;

  function getApiBase() {
    const saved = localStorage.getItem(KEYS.API_BASE);
    if (saved !== null) {
      return saved.trim().replace(/\/+$/, '');
    }
    return IS_CAPACITOR ? DEFAULT_CLOUD_URL : '';
  }

  function setApiBase(url) {
    const clean = String(url || '').trim().replace(/\/+$/, '');
    if (!clean) localStorage.removeItem(KEYS.API_BASE);
    else localStorage.setItem(KEYS.API_BASE, clean);
    return clean;
  }

  function hasServerEndpoint() {
    if (getApiBase()) return true;
    return IS_WEB_HTTP;
  }

  function buildApiUrl(path) {
    const base = getApiBase();
    return base ? `${base}${path}` : path;
  }

  function readCookie(name) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const m = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
    return m ? decodeURIComponent(m[1]) : null;
  }

  let cachedCsrfToken = '';

  async function ensureCsrf(forceRefresh = false) {
    if (!forceRefresh) {
      const existing = readCookie('XSRF-TOKEN') || cachedCsrfToken;
      if (existing) return existing;
    }
    const res = await fetch(buildApiUrl('/api/auth/csrf'), { credentials: 'include' });
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      const token = data.token || readCookie('XSRF-TOKEN') || '';
      if (token) cachedCsrfToken = token;
      return token;
    }
    return '';
  }

  async function apiRequest(path, options = {}) {
    if (!hasServerEndpoint()) {
      const netErr = new Error('OFFLINE_MODE');
      netErr.offline = true;
      throw netErr;
    }
    const method = (options.method || 'GET').toUpperCase();
    const headers = new Headers(options.headers || {});
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
      const csrf = await ensureCsrf();
      if (csrf) headers.set('X-XSRF-TOKEN', csrf);
    }
    if (!(options.body instanceof FormData) && options.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    let res;
    try {
      res = await fetch(buildApiUrl(path), {
        ...options,
        method,
        headers,
        credentials: 'include',
      });
    } catch (e) {
      const netErr = new Error('OFFLINE_MODE');
      netErr.offline = true;
      throw netErr;
    }

    if (res.status === 204) return null;
    const isJson = (res.headers.get('content-type') || '').includes('application/json');
    const payload = isJson ? await res.json().catch(() => null) : null;
    if (!res.ok) {
      const err = new Error(payload?.message || `Ошибка сервера (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return payload;
  }

  function mapServerUser(dto) {
    const isStudent = dto.role === 'STUDENT';
    const isAisulu = (dto.email || '').toLowerCase().includes('omarova');
    return {
      id: dto.id,
      email: dto.email,
      role: isStudent ? 'student' : 'teacher',
      name: dto.fullName,
      group: dto.groupCode || (isAisulu ? 'Математика кафедрасы' : 'IT кафедрасы'),
      course: dto.courseYear ? `${dto.courseYear}-курс` : '2-курс',
      cardNumber: dto.studentCardNumber || 'ARQA-2026-0148',
      title: isAisulu ? 'апай' : 'ағай',
      gpa: 3.85,
      serverBacked: true,
    };
  }

  function getCurrentUser() {
    return readJSON(KEYS.USER, null);
  }

  function setCurrentUser(user) {
    if (!user) {
      localStorage.removeItem(KEYS.USER);
    } else {
      writeJSON(KEYS.USER, user);
    }
  }

  // ==================== AUTHENTICATION WITH SPRING BOOT ====================
  async function apiLogin(email, password) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();
    try {
      const dto = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: cleanEmail, password: cleanPass }),
      });
      cachedCsrfToken = '';
      await ensureCsrf(true).catch(() => {});
      const mapped = mapServerUser(dto);
      setCurrentUser(mapped);
      return { ok: true, user: mapped, server: true };
    } catch (err) {
      if (!err.offline) {
        return { ok: false, message: err.message || 'Неверный email или пароль' };
      }
      // Запасной оффлайн-режим (только когда сервер недоступен / открыт APK)
      const fallback = ACCOUNTS.find(
        (a) => a.email === cleanEmail && (a.pass === cleanPass || a.altPass === cleanPass)
      );
      if (!fallback) {
        return { ok: false, message: 'Неверная почта или пароль' };
      }
      const offlineUser = { ...fallback, serverBacked: false };
      setCurrentUser(offlineUser);
      return { ok: true, user: offlineUser, server: false };
    }
  }

  async function checkServerSession() {
    if (!hasServerEndpoint()) return getCurrentUser();
    try {
      const dto = await apiRequest('/api/auth/me');
      const prev = getCurrentUser();
      const mapped = mapServerUser(dto);
      if (prev && prev.gpa) mapped.gpa = prev.gpa;
      setCurrentUser(mapped);
      return mapped;
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        const cur = getCurrentUser();
        if (cur && cur.serverBacked) setCurrentUser(null);
        return null;
      }
      return getCurrentUser();
    }
  }

  async function apiLogout() {
    try {
      if (hasServerEndpoint()) await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch { /* ignore */ }
    cachedCsrfToken = '';
    setCurrentUser(null);
  }

  // ==================== STUDENT SERVER DATA HYDRATION ====================
  function formatDaysLeft(dueIso) {
    if (!dueIso) return { kk: 'Ашық', ru: 'Открыто', dueKk: '', dueRu: '' };
    const d = new Date(dueIso);
    const diffMs = d.getTime() - Date.now();
    const days = Math.ceil(diffMs / 86400000);
    const dueRu = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) + ' · ' + d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    const dueKk = d.toLocaleDateString('kk-KZ', { day: 'numeric', month: 'long' }) + ' · ' + d.toLocaleTimeString('kk-KZ', { hour: '2-digit', minute: '2-digit' });
    if (days < 0) return { kk: 'Мерзімі өтті', ru: 'Просрочено', dueKk, dueRu };
    if (days === 0) return { kk: 'Бүгін', ru: 'Сегодня', dueKk, dueRu };
    return { kk: `${days} күн қалды`, ru: `Осталось ${days} дн.`, dueKk, dueRu };
  }

  async function syncStudentFromServer() {
    if (!hasServerEndpoint()) return false;
    try {
      const [dash, journal, assignments, ghSummary] = await Promise.all([
        apiRequest('/api/dashboard'),
        apiRequest('/api/journal'),
        apiRequest('/api/assignments'),
        apiRequest('/api/gamehub/summary'),
      ]);

      const cur = getCurrentUser();
      const updatedUser = {
        ...(cur || {}),
        ...mapServerUser(dash.user),
        gpa: Number(dash.cumulativeGpa || 3.8),
      };
      setCurrentUser(updatedUser);

      // Сохраняем реальное расписание и журнал из БД
      writeJSON(KEYS.SERVER_SCHEDULE, dash.todaySchedule || []);
      writeJSON(KEYS.SERVER_JOURNAL, journal || []);

      // Задания и индивидуальные сдачи студента
      const mappedTasks = (assignments || []).map((a) => {
        const dl = formatDaysLeft(a.dueAt);
        const sub = a.latestSubmission;
        const isSent = a.myStatus === 'SUBMITTED' || a.myStatus === 'GRADED';
        return {
          id: a.id,
          serverBacked: true,
          subject: a.subjectName,
          subjectRu: a.subjectName,
          title: a.title,
          titleRu: a.title,
          description: a.description,
          due: dl.dueKk,
          dueRu: dl.dueRu,
          format: a.allowedFormats || 'PDF,PY,DOCX',
          daysLeft: a.myStatus === 'RETURNED' ? 'Қайта өңдеуге' : dl.kk,
          daysLeftRu: a.myStatus === 'RETURNED' ? 'На доработку' : dl.ru,
          status: isSent ? 'sent' : 'open',
          myStatus: a.myStatus,
          maxScore: a.maxScore || 100,
          fileName: sub?.originalFileName || (sub?.studentNote ? 'Комментарий' : ''),
          hasFile: Boolean(sub?.hasFile),
          submissionId: sub?.id || null,
          attemptNumber: sub?.attemptNumber || 0,
          graded: a.myStatus === 'GRADED',
          score: sub?.score ?? null,
          comment: sub?.teacherComment || '',
        };
      });
      writeJSON(KEYS.TASKS, mappedTasks);

      // Синхронизируем оценённые сдачи для уведомлений
      const gradedSubs = mappedTasks
        .filter((t) => t.submissionId)
        .map((t) => ({
          id: t.submissionId,
          taskId: t.id,
          student: updatedUser.name,
          email: updatedUser.email,
          group: updatedUser.group,
          task: `${t.subject}: ${t.title}`,
          code: t.fileName || '',
          graded: t.graded,
          score: t.score ?? '',
          comment: t.comment || '',
        }));
      writeJSON(KEYS.SUBMISSIONS, gradedSubs);

      // Объявления из БД
      if (Array.isArray(dash.announcements) && dash.announcements.length) {
        const mappedAnns = dash.announcements.map((an) => ({
          id: an.id,
          title: an.title,
          titleRu: an.title,
          body: an.body,
          bodyRu: an.body,
          date: an.createdAt ? new Date(an.createdAt).toLocaleDateString('ru-RU') : '',
          author: an.authorName,
        }));
        writeJSON(KEYS.ANNOUNCEMENTS, mappedAnns);
      }

      // Game Hub профиль, покупки и лидерборд из БД
      if (ghSummary && ghSummary.profile) {
        const localGh = getGameHubState(updatedUser.email);
        const serverPurchases = (ghSummary.purchases || []).map((p) => p.itemName);
        const mergedBought = Array.from(new Set([...(localGh.boughtItems || []), ...serverPurchases]));
        const nextGh = {
          ...localGh,
          xp: ghSummary.profile.xp,
          lvl: ghSummary.profile.level,
          gold: ghSummary.profile.crowns,
          boughtItems: mergedBought,
          hasGoldFrame: localGh.hasGoldFrame || mergedBought.some((x) => String(x).toLowerCase().includes('рамка')),
        };
        writeJSON(getGameHubKey(updatedUser.email), nextGh);
        localStorage.setItem('smartstudent_streak_days', String(ghSummary.profile.streakDays || 12));
        writeJSON(KEYS.SERVER_LEADERBOARD, ghSummary.leaderboard || []);
      }

      window.dispatchEvent(new CustomEvent('smartstudent:synced'));
      return true;
    } catch {
      return false;
    }
  }

  async function submitTaskToServer(assignmentId, file, noteText) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user || !user.serverBacked) {
      return { ok: true, offline: true };
    }
    try {
      const fd = new FormData();
      if (file) fd.append('file', file);
      const fallbackNote = !file && (!noteText || !noteText.trim()) ? 'Решение отправлено через кабинет SmartStudent' : (noteText || '').trim();
      if (fallbackNote) fd.append('note', fallbackNote);

      const sub = await apiRequest(`/api/assignments/${assignmentId}/submissions`, {
        method: 'POST',
        body: fd,
      });
      await syncStudentFromServer();
      return { ok: true, submission: sub };
    } catch (err) {
      return { ok: false, message: err.message || 'Ошибка загрузки файла на сервер' };
    }
  }

  async function bookConsultationOnServer(teacherName, slotLabel, question) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user || !user.serverBacked) return { ok: true, offline: true };
    // В DataSeeder teacher@arqa.edu.kz -> id 4, omarova@arqa.edu.kz -> id 5
    const teacherId = String(teacherName || '').includes('Омарова') ? 5 : 4;
    try {
      await apiRequest('/api/consultations', {
        method: 'POST',
        body: JSON.stringify({
          teacherId,
          slotLabel: slotLabel || '14:00–14:30',
          question: (question || 'Консультация по курсу').trim(),
        }),
      });
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  // ==================== TEACHER SERVER DATA HYDRATION & ACTIONS ====================
  async function syncTeacherFromServer() {
    if (!hasServerEndpoint()) return null;
    try {
      const me = await checkServerSession();
      if (!me || me.role !== 'teacher') return null;

      const [offerings, allSubs, anns] = await Promise.all([
        apiRequest('/api/teacher/offerings'),
        apiRequest('/api/teacher/submissions'),
        apiRequest('/api/announcements'),
      ]);

      writeJSON(KEYS.TEACHER_OFFERINGS, offerings || []);

      const groupsMap = {};
      for (const off of offerings || []) {
        const key = `${off.groupCode} · ${off.subjectCode}`;
        const jRows = await apiRequest(`/api/teacher/offerings/${off.id}/journal`);
        groupsMap[key] = (jRows || []).map((st) => {
          const pct = st.attendance?.attendancePercent ?? 100;
          const attCode = pct >= 95 ? 'p' : pct >= 80 ? 'l' : 'a';
          return {
            id: st.enrollmentId,
            enrollmentId: st.enrollmentId,
            studentId: st.studentId,
            offeringId: off.id,
            groupCode: off.groupCode,
            name: st.studentName,
            email: '',
            att: attCode,
            l1: Math.round(Number(st.rk1Score || 0)),
            l2: Math.round(Number(st.rk2Score || 0)),
            rk: st.examScore !== null && st.examScore !== undefined
              ? Math.round(Number(st.examScore))
              : Math.round(Number(st.finalScore || 0)),
            hasExam: st.examScore !== null && st.examScore !== undefined,
            finalScore: Math.round(Number(st.finalScore || 0)),
            letterGrade: st.letterGrade || '—',
          };
        });
      }
      if (Object.keys(groupsMap).length) {
        writeJSON(KEYS.TEACHER_GROUPS, groupsMap);
      }

      const mappedSubs = (allSubs || []).map((s) => ({
        id: s.id,
        assignmentId: s.assignmentId,
        student: s.studentName,
        email: '',
        group: `#${s.attemptNumber}`,
        task: `Задание #${s.assignmentId} · Попытка #${s.attemptNumber}`,
        code: s.studentNote
          ? `${s.studentNote}${s.originalFileName ? `\n[Файл: ${s.originalFileName}]` : ''}`
          : (s.originalFileName ? `[Прикреплён файл: ${s.originalFileName}]` : 'Без текстового комментария'),
        hasFile: Boolean(s.hasFile),
        fileName: s.originalFileName || '',
        fileUrl: s.hasFile ? buildApiUrl(`/api/submissions/${s.id}/file`) : '',
        graded: s.status === 'GRADED',
        score: s.score ?? '',
        comment: s.teacherComment || '',
      }));
      writeJSON(KEYS.SUBMISSIONS, mappedSubs);

      if (Array.isArray(anns)) {
        writeJSON(KEYS.ANNOUNCEMENTS, anns.map((a) => ({
          id: a.id,
          title: a.title,
          titleRu: a.title,
          body: a.body,
          bodyRu: a.body,
          date: a.createdAt ? new Date(a.createdAt).toLocaleDateString('ru-RU') : '',
          author: a.authorName,
        })));
      }

      return { offerings, groupsMap, submissions: mappedSubs };
    } catch {
      return null;
    }
  }

  async function teacherUpdateAttendanceServer(enrollmentId, attCode) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user?.serverBacked || !enrollmentId) return;
    const statusMap = { p: 'PRESENT', l: 'LATE', a: 'ABSENT' };
    const today = new Date().toISOString().slice(0, 10);
    try {
      await apiRequest(`/api/teacher/enrollments/${enrollmentId}/attendance`, {
        method: 'PUT',
        body: JSON.stringify({ lessonDate: today, status: statusMap[attCode] || 'PRESENT' }),
      });
    } catch { /* ignore */ }
  }

  async function teacherUpdateScoreServer(studentRow) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user?.serverBacked || !studentRow?.enrollmentId) return;
    try {
      await apiRequest(`/api/teacher/enrollments/${studentRow.enrollmentId}/grade`, {
        method: 'PUT',
        body: JSON.stringify({
          rk1Score: Number(studentRow.l1) || 0,
          rk2Score: Number(studentRow.l2) || 0,
          examScore: Number(studentRow.rk) || null,
        }),
      });
    } catch { /* ignore */ }
  }

  async function teacherGradeSubmissionServer(submissionId, score, comment, status = 'GRADED') {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user?.serverBacked) return { ok: true, offline: true };
    try {
      await apiRequest(`/api/teacher/submissions/${submissionId}/grade`, {
        method: 'POST',
        body: JSON.stringify({
          score: Math.max(0, Math.min(1000, Number(score) || 0)),
          teacherComment: comment || 'Проверено преподавателем',
          status,
        }),
      });
      await syncTeacherFromServer();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  async function teacherCreateAssignmentServer(offeringId, title, dueDateStr) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user?.serverBacked || !offeringId) return { ok: true, offline: true };
    let dueIso;
    if (dueDateStr && /^\d{4}-\d{2}-\d{2}$/.test(dueDateStr)) {
      dueIso = `${dueDateStr}T18:00:00Z`;
    } else {
      dueIso = new Date(Date.now() + 5 * 86400000).toISOString();
    }
    try {
      const created = await apiRequest('/api/teacher/assignments', {
        method: 'POST',
        body: JSON.stringify({
          courseOfferingId: Number(offeringId),
          title: title.trim(),
          description: 'Задание опубликовано через кабинет преподавателя SmartStudent.',
          dueAt: dueIso,
          maxScore: 100,
          allowedFormats: 'PDF,PY,DOCX,ZIP,SQL,TXT',
        }),
      });
      return { ok: true, assignment: created };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  async function teacherCreateAnnouncementServer(offeringId, title, body) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user?.serverBacked) return { ok: true, offline: true };
    try {
      await apiRequest('/api/teacher/announcements', {
        method: 'POST',
        body: JSON.stringify({
          courseOfferingId: offeringId ? Number(offeringId) : null,
          title: title.trim(),
          body: (body || title).trim(),
        }),
      });
      await syncTeacherFromServer();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  async function teacherRewardStudentServer(enrollmentId, xpAdd, crownsAdd) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user?.serverBacked || !enrollmentId) return;
    try {
      await apiRequest(`/api/teacher/enrollments/${enrollmentId}/reward`, {
        method: 'POST',
        body: JSON.stringify({ xpAdd, crownsDelta: crownsAdd }),
      });
    } catch { /* ignore */ }
  }

  // ==================== GAME HUB SERVER SYNC ====================
  async function syncGameHubRewardDelta(xpAdd, crownsDelta) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user?.serverBacked || user.role !== 'student') return null;
    if (xpAdd === 0 && crownsDelta === 0) return null;
    const safeXp = Math.max(0, Math.min(500, Math.round(xpAdd)));
    const safeCrowns = Math.max(-500, Math.min(500, Math.round(crownsDelta)));
    try {
      const profile = await apiRequest('/api/gamehub/reward', {
        method: 'POST',
        body: JSON.stringify({ xpAdd: safeXp, crownsDelta: safeCrowns }),
      });
      if (profile) {
        const curGh = getGameHubState(user.email);
        curGh.xp = profile.xp;
        curGh.lvl = profile.level;
        curGh.gold = profile.crowns;
        writeJSON(getGameHubKey(user.email), curGh);
      }
      return profile;
    } catch {
      return null;
    }
  }

  async function syncGameHubSummaryFromServer() {
    if (!hasServerEndpoint()) return null;
    try {
      const me = await checkServerSession();
      if (!me || me.role !== 'student') return null;
      const summary = await apiRequest('/api/gamehub/summary');
      if (summary?.profile) {
        const curGh = getGameHubState(me.email);
        curGh.xp = summary.profile.xp;
        curGh.lvl = summary.profile.level;
        curGh.gold = summary.profile.crowns;
        writeJSON(getGameHubKey(me.email), curGh);
        writeJSON(KEYS.SERVER_LEADERBOARD, summary.leaderboard || []);
      }
      return summary;
    } catch {
      return null;
    }
  }

  // ==================== EXISTING STORE HELPERS ====================
  function findEmailByName(name) {
    const acc = ACCOUNTS.find((a) => a.name === name);
    if (acc) return acc.email;
    const groups = getTeacherGroups();
    for (const g of Object.values(groups)) {
      const st = g.find((s) => s.name === name);
      if (st && st.email) return st.email;
    }
    return null;
  }

  function getGameHubKey(email) {
    if (email) return `smartstudent_gamehub_save_${email}`;
    const u = getCurrentUser();
    return `smartstudent_gamehub_save_${u ? u.email : 'guest'}`;
  }

  function getGameHubState(email) {
    const key = getGameHubKey(email);
    const saved = readJSON(key, null);
    return saved ? { ...DEFAULT_GAMEHUB, ...saved } : structuredClone(DEFAULT_GAMEHUB);
  }

  function saveGameHubState(state, email) {
    writeJSON(getGameHubKey(email), state);
  }

  function awardStudentGameHub(studentNameOrEmail, xpAdd = 50, goldAdd = 50) {
    const email = studentNameOrEmail && studentNameOrEmail.includes('@')
      ? studentNameOrEmail
      : findEmailByName(studentNameOrEmail);
    const curUser = getCurrentUser();
    const targetEmail = email || (curUser?.role === 'student' ? curUser.email : 'nurbi@arqa.edu.kz');
    const gh = getGameHubState(targetEmail);
    gh.xp += xpAdd;
    gh.gold += goldAdd;
    while (gh.xp >= 1000) {
      gh.xp -= 1000;
      gh.lvl += 1;
    }
    saveGameHubState(gh, targetEmail);
    if (curUser?.role === 'student' && curUser?.serverBacked && targetEmail === curUser.email) {
      void syncGameHubRewardDelta(xpAdd, goldAdd);
    }
    return gh;
  }

  function getServerJournal() {
    return readJSON(KEYS.SERVER_JOURNAL, []);
  }
  function getServerSchedule() {
    return readJSON(KEYS.SERVER_SCHEDULE, []);
  }
  function getServerLeaderboard() {
    return readJSON(KEYS.SERVER_LEADERBOARD, []);
  }
  function getTeacherOfferingsCache() {
    return readJSON(KEYS.TEACHER_OFFERINGS, []);
  }

  function getTasks() {
    return readJSON(KEYS.TASKS, DEFAULT_TASKS);
  }
  function saveTasks(tasks) {
    writeJSON(KEYS.TASKS, tasks);
  }

  function getSubmissions() {
    return readJSON(KEYS.SUBMISSIONS, DEFAULT_SUBMISSIONS);
  }
  function saveSubmissions(subs) {
    writeJSON(KEYS.SUBMISSIONS, subs);
  }

  function getAnnouncements() {
    return readJSON(KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS);
  }
  function saveAnnouncements(list) {
    writeJSON(KEYS.ANNOUNCEMENTS, list);
  }

  function getScrolls() {
    return readJSON(KEYS.SCROLLS, DEFAULT_SCROLLS);
  }
  function saveScrolls(list) {
    writeJSON(KEYS.SCROLLS, list);
  }

  function requestTimeScroll(studentName, email, taskLabel) {
    const scrolls = getScrolls();
    scrolls.unshift({
      id: Date.now(),
      student: studentName || 'Студент',
      email: email || '',
      task: taskLabel || 'Кезекті зертханалық жұмыс (+24с)',
      status: 'pending',
    });
    saveScrolls(scrolls);
    return scrolls;
  }

  function getTeacherGroups() {
    return readJSON(KEYS.TEACHER_GROUPS, DEFAULT_GROUPS);
  }
  function saveTeacherGroups(groups) {
    writeJSON(KEYS.TEACHER_GROUPS, groups);
  }

  function getTeacherTotalGold() {
    return Number(localStorage.getItem(KEYS.TEACHER_GOLD) || '0');
  }
  function addTeacherTotalGold(amount) {
    const next = getTeacherTotalGold() + amount;
    localStorage.setItem(KEYS.TEACHER_GOLD, String(next));
    return next;
  }

  function getAvatarKey(email) {
    const e = email || getCurrentUser()?.email || 'guest';
    return `smartstudent_custom_avatar_${e}`;
  }

  function getInitials(name) {
    const parts = (name || 'SS').trim().split(/\s+/);
    return parts.map((p) => p[0] || '').join('').slice(0, 2).toUpperCase();
  }

  function getLang() {
    const saved = localStorage.getItem(KEYS.LANG);
    return saved === 'ru' ? 'ru' : 'kk';
  }

  function setLang(lang) {
    localStorage.setItem(KEYS.LANG, lang === 'ru' ? 'ru' : 'kk');
  }

  function getNotesKey(email) {
    const e = email || getCurrentUser()?.email || 'guest';
    return `smartstudent_notes_v3_${e}`;
  }

  function getNotes(email) {
    return readJSON(getNotesKey(email), [
      { id: 1, text: 'Python №4 лабаны тексеру', textRu: 'Проверить лабораторную №4 по Python', done: false },
      { id: 2, text: 'Кітапханадан SQL оқулығын жүктеу', textRu: 'Скачать учебник по SQL из библиотеки', done: true },
    ]);
  }

  function saveNotes(notes, email) {
    writeJSON(getNotesKey(email), notes);
  }

  // ==================== LIVE PIN ATTENDANCE SESSION ====================
  function startAttendanceSession(group, durationSec = 180) {
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    const session = {
      pin,
      group: group || '2ПО-225',
      expiresAt: Date.now() + durationSec * 1000,
      checkedEmails: [],
    };
    writeJSON(KEYS.ATT_SESSION, session);
    return session;
  }

  function getAttendanceSession() {
    const sess = readJSON(KEYS.ATT_SESSION, null);
    if (!sess || !sess.expiresAt || Date.now() > sess.expiresAt) return null;
    return sess;
  }

  function markAttendanceByPin(email, name, group, enteredPin) {
    const cleanPin = String(enteredPin || '').trim();
    const sess = getAttendanceSession();
    const targetEmail = (email || '').toLowerCase();

    if (sess) {
      if (cleanPin !== String(sess.pin)) {
        return { ok: false, reason: 'wrong_pin' };
      }
      if (Array.isArray(sess.checkedEmails) && sess.checkedEmails.includes(targetEmail)) {
        return { ok: false, reason: 'already_marked' };
      }
      sess.checkedEmails = [...(sess.checkedEmails || []), targetEmail];
      writeJSON(KEYS.ATT_SESSION, sess);
    } else if (cleanPin !== '4829') {
      return { ok: false, reason: 'no_session' };
    } else {
      const demoKey = `smartstudent_demo_pin_used_${targetEmail}`;
      if (sessionStorage.getItem(demoKey) === '1') {
        return { ok: false, reason: 'already_marked' };
      }
      sessionStorage.setItem(demoKey, '1');
    }

    const groups = getTeacherGroups();
    for (const gList of Object.values(groups)) {
      const st = gList.find((s) => (s.email && s.email.toLowerCase() === targetEmail) || s.name === name);
      if (st) st.att = 'p';
    }
    saveTeacherGroups(groups);
    awardStudentGameHub(targetEmail || name, 20, 0);
    return { ok: true };
  }

  // ==================== TEACHER -> STUDENT ALERTS ====================
  function getAlerts() {
    return readJSON(KEYS.ALERTS, []);
  }

  function sendStudentAlert(email, studentName, titleKk, titleRu, bodyKk, bodyRu) {
    const list = getAlerts();
    list.unshift({
      id: Date.now(),
      email: (email || findEmailByName(studentName) || '').toLowerCase(),
      student: studentName || '',
      title: titleKk,
      titleRu: titleRu || titleKk,
      body: bodyKk,
      bodyRu: bodyRu || bodyKk,
      date: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
    });
    writeJSON(KEYS.ALERTS, list.slice(0, 25));
    return list;
  }

  function getStudentAlerts(email, studentName) {
    const e = (email || '').toLowerCase();
    return getAlerts().filter((a) => !a.email || a.email === e || (studentName && a.student === studentName));
  }

  // ==================== STUDENT LIVE ACADEMIC RECORD ====================
  function getStudentJournalRow(email, name) {
    const e = (email || '').toLowerCase();
    const groups = getTeacherGroups();
    for (const gList of Object.values(groups)) {
      const st = gList.find((s) => (s.email && s.email.toLowerCase() === e) || s.name === name);
      if (st) {
        const avg = Math.round((Number(st.l1) + Number(st.l2) + Number(st.rk)) / 3);
        return { ...st, avg };
      }
    }
    return { att: 'p', l1: 95, l2: 92, rk: 94, avg: 94 };
  }

  // ==================== ONE-CLICK DEMO RESET ====================
  function resetDemoState() {
    const keepKeys = new Set([KEYS.USER, KEYS.API_BASE, KEYS.LANG, KEYS.THEME, 'smartstudent_theme_v2']);
    const toRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('smartstudent_') && !keepKeys.has(k)) {
        toRemove.push(k);
      }
    }
    toRemove.forEach((k) => localStorage.removeItem(k));
    sessionStorage.removeItem('smartstudent_demo_pin_used_nurbi@arqa.edu.kz');
    sessionStorage.removeItem('smartstudent_demo_pin_used_aidana@arqa.edu.kz');
    if (hasServerEndpoint() && getCurrentUser()?.serverBacked) {
      void syncStudentFromServer();
    }
  }

  return {
    KEYS,
    ACCOUNTS,
    IS_CAPACITOR,
    getApiBase,
    setApiBase,
    hasServerEndpoint,
    buildApiUrl,
    escapeHtml,
    apiRequest,
    apiLogin,
    checkServerSession,
    apiLogout,
    syncStudentFromServer,
    submitTaskToServer,
    bookConsultationOnServer,
    syncTeacherFromServer,
    teacherUpdateAttendanceServer,
    teacherUpdateScoreServer,
    teacherGradeSubmissionServer,
    teacherCreateAssignmentServer,
    teacherCreateAnnouncementServer,
    teacherRewardStudentServer,
    syncGameHubRewardDelta,
    syncGameHubSummaryFromServer,
    getServerJournal,
    getServerSchedule,
    getServerLeaderboard,
    getTeacherOfferingsCache,
    getCurrentUser,
    setCurrentUser,
    getGameHubKey,
    getGameHubState,
    saveGameHubState,
    awardStudentGameHub,
    getTasks,
    saveTasks,
    getSubmissions,
    saveSubmissions,
    getAnnouncements,
    saveAnnouncements,
    getScrolls,
    saveScrolls,
    requestTimeScroll,
    getTeacherGroups,
    saveTeacherGroups,
    getTeacherTotalGold,
    addTeacherTotalGold,
    getAvatarKey,
    getInitials,
    getLang,
    setLang,
    getNotes,
    saveNotes,
    startAttendanceSession,
    getAttendanceSession,
    markAttendanceByPin,
    sendStudentAlert,
    getStudentAlerts,
    getStudentJournalRow,
    resetDemoState,
  };
})();
