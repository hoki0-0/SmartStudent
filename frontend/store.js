// ==================== SMARTSTUDENT SHARED DATA STORE + SPRING BOOT API BRIDGE ====================
// Единый слой синхронизации с Spring Boot backend (index.html, teacher.html, gamehub.html)

window.SmartStore = (function () {
  const KEYS = {
    USER: 'smartstudent_current_user',
    API_BASE: 'smartstudent_api_base',
    TASKS: 'smartstudent_tasks_v3',
    SUBMISSIONS: 'smartstudent_submissions_v2',
    ANNOUNCEMENTS: 'smartstudent_announcements_v3',
    SCROLLS: 'smartstudent_scrolls_v2',
    CONSULTATIONS: 'smartstudent_consultations_v1',
    TEACHER_GROUPS: 'smartstudent_teacher_groups_v2',
    TEACHER_OFFERINGS: 'smartstudent_teacher_offerings_v1',
    TEACHER_ASSIGNMENTS: 'smartstudent_teacher_assignments_v1',
    TEACHER_GOLD: 'smartstudent_teacher_gold_v2',
    SERVER_JOURNAL: 'smartstudent_server_journal_v1',
    SERVER_SCHEDULE: 'smartstudent_server_schedule_v1',
    SERVER_TRANSCRIPT: 'smartstudent_server_transcript_v1',
    SERVER_LEADERBOARD: 'smartstudent_server_lb_v1',
    SERVER_TEACHERS: 'smartstudent_server_teachers_v1',
    SERVER_MATERIALS: 'smartstudent_server_materials_v1',
    SERVER_ALERTS: 'smartstudent_server_alerts_v1',
    TEACHER_ACTIVITY: 'smartstudent_teacher_activity_v1',
    ALERTS: 'smartstudent_alerts_v1',
    ATT_SESSION: 'smartstudent_att_session_v1',
    THEME: 'smartstudent-theme',
    LANG: 'smartstudent_lang',
  };

  // Резервные записи только для автономного режима без сети
  const ACCOUNTS = [
    { email: 'nurbi@arqa.edu.kz', pass: 'Student123!', role: 'student', name: 'Нұрби Шамшиден', group: '2ПО-225', course: '2-курс', gpa: 3.85, cardNumber: 'ST-2026-0148' },
    { email: 'aidana@arqa.edu.kz', pass: 'Student123!', role: 'student', name: 'Айдана Сәрсен', group: 'IT-24-2', course: '2-курс', gpa: 3.80, cardNumber: 'ST-2026-0210' },
    { email: 'alikhan@arqa.edu.kz', pass: 'Student123!', role: 'student', name: 'Әлихан Болат', group: '2ПО-225', course: '2-курс', gpa: 3.10, cardNumber: 'ST-2026-0149' },
    { email: 'teacher@arqa.edu.kz', pass: 'Teacher123!', role: 'teacher', name: 'Данияр Әбілов', group: 'IT кафедрасы', title: 'ағай' },
    { email: 'omarova@arqa.edu.kz', pass: 'Teacher123!', role: 'teacher', name: 'Айсұлу Омарова', group: 'Математика кафедрасы', title: 'апай' },
  ];

  const DEFAULT_GROUPS = {
    '2ПО-225 · CS201': [
      { id: 1, enrollmentId: 1, studentId: 1, offeringId: 1, groupCode: '2ПО-225', name: 'Нұрби Шамшиден', email: 'nurbi@arqa.edu.kz', att: 'p', l1: 94, l2: 96, rk: 95 },
      { id: 2, enrollmentId: 5, studentId: 3, offeringId: 1, groupCode: '2ПО-225', name: 'Әлихан Болат', email: 'alikhan@arqa.edu.kz', att: 'l', l1: 64, l2: 68, rk: 66 },
    ],
    'IT-24-2 · CS201': [
      { id: 11, enrollmentId: 7, studentId: 2, offeringId: 4, groupCode: 'IT-24-2', name: 'Айдана Сәрсен', email: 'aidana@arqa.edu.kz', att: 'p', l1: 93, l2: 95, rk: 94 },
    ],
  };

  const DEFAULT_TASKS = [
    {
      id: 1,
      subjectId: 1,
      subject: 'Основы программирования (Python)',
      subjectRu: 'Основы программирования (Python)',
      title: 'Лабораторная №4: Списки, словари и генераторы',
      titleRu: 'Лабораторная №4: Списки, словари и генераторы',
      description: 'Реализуйте обработку учебного датасета в Python с использованием list/dict comprehensions.',
      due: '4 күн ішінде',
      dueRu: 'Через 4 дня',
      format: 'PY,PDF,ZIP,TXT',
      daysLeft: '4 күн қалды',
      daysLeftRu: 'Осталось 4 дня',
      status: 'open',
      myStatus: 'NOT_SUBMITTED',
      personal: false,
      fileName: '',
    },
  ];

  const DEFAULT_SUBMISSIONS = [];
  const DEFAULT_ANNOUNCEMENTS = [];
  const DEFAULT_SCROLLS = [];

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

  function formatFileSize(bytes) {
    const n = Number(bytes || 0);
    if (!n || n <= 0) return '';
    if (n < 1024) return `${n} Б`;
    if (n < 1048576) return `${Math.max(1, Math.round(n / 1024))} КБ`;
    return `${(n / 1048576).toFixed(1)} МБ`;
  }

  // ==================== LOW-LEVEL HTTP + CSRF CLIENT ====================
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
      const token = readCookie('XSRF-TOKEN') || data.token || '';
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
    } catch {
      const netErr = new Error('OFFLINE_MODE');
      netErr.offline = true;
      throw netErr;
    }

    if (res.status === 204) return null;
    const isJson = (res.headers.get('content-type') || '').includes('application/json');
    const payload = isJson ? await res.json().catch(() => null) : null;
    if (!res.ok) {
      if (res.status === 403 && !['GET', 'HEAD', 'OPTIONS'].includes(method) && !options._csrfRetried) {
        cachedCsrfToken = '';
        const fresh = await ensureCsrf(true).catch(() => '');
        if (fresh) {
          return apiRequest(path, { ...options, _csrfRetried: true });
        }
      }
      const fieldMsg = payload?.fieldErrors ? Object.values(payload.fieldErrors).join('; ') : '';
      const err = new Error(fieldMsg || payload?.message || `Ошибка сервера (${res.status})`);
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
      cardNumber: dto.studentCardNumber || 'ST-2026-0148',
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

  // ==================== AUTH & STUDENT REGISTRATION ====================
  async function fetchAvailableGroups() {
    if (!hasServerEndpoint()) {
      return [
        { id: 1, code: '2ПО-225', name: 'Программное обеспечение', courseYear: 2 },
        { id: 2, code: 'IT-24-2', name: 'Информационные системы', courseYear: 2 },
      ];
    }
    try {
      const list = await apiRequest('/api/auth/groups');
      return Array.isArray(list) && list.length ? list : [
        { id: 1, code: '2ПО-225', name: 'Программное обеспечение', courseYear: 2 },
        { id: 2, code: 'IT-24-2', name: 'Информационные системы', courseYear: 2 },
      ];
    } catch {
      return [
        { id: 1, code: '2ПО-225', name: 'Программное обеспечение', courseYear: 2 },
        { id: 2, code: 'IT-24-2', name: 'Информационные системы', courseYear: 2 },
      ];
    }
  }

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
      const fallback = ACCOUNTS.find((a) => a.email === cleanEmail && a.pass === cleanPass);
      if (!fallback) {
        return { ok: false, message: 'Неверная почта или пароль' };
      }
      const offlineUser = { ...fallback, serverBacked: false };
      setCurrentUser(offlineUser);
      return { ok: true, user: offlineUser, server: false };
    }
  }

  async function apiRegister(fullName, email, groupCode, password) {
    const cleanEmail = (email || '').trim().toLowerCase();
    try {
      const dto = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: (fullName || '').trim(),
          email: cleanEmail,
          groupCode: (groupCode || '2ПО-225').trim(),
          password: password || '',
        }),
      });
      cachedCsrfToken = '';
      await ensureCsrf(true).catch(() => {});
      const mapped = mapServerUser(dto);
      setCurrentUser(mapped);
      return { ok: true, user: mapped, server: true };
    } catch (err) {
      if (!err.offline) {
        return { ok: false, message: err.message || 'Ошибка регистрации' };
      }
      const offlineUser = {
        id: Date.now(),
        email: cleanEmail,
        role: 'student',
        name: (fullName || 'Студент').trim(),
        group: groupCode || '2ПО-225',
        course: '2-курс',
        cardNumber: 'ST-2026-1099',
        gpa: 0,
        serverBacked: false,
      };
      ACCOUNTS.push({ ...offlineUser, pass: password });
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

  async function apiChangePassword(currentPassword, newPassword) {
    if (!hasServerEndpoint() || !getCurrentUser()?.serverBacked) {
      return { ok: false, message: 'Смена пароля доступна только при подключении к серверу' };
    }
    try {
      const res = await apiRequest('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      return { ok: true, message: res?.message || 'Пароль успешно изменён' };
    } catch (err) {
      return { ok: false, message: err.message || 'Не удалось изменить пароль' };
    }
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
      const [dash, journal, assignments, transcript, ghSummary, alerts, materials, teachers] = await Promise.all([
        apiRequest('/api/dashboard'),
        apiRequest('/api/journal'),
        apiRequest('/api/assignments'),
        apiRequest('/api/transcript'),
        apiRequest('/api/gamehub/summary'),
        apiRequest('/api/alerts').catch(() => []),
        apiRequest('/api/materials').catch(() => []),
        apiRequest('/api/teachers').catch(() => []),
      ]);

      const cur = getCurrentUser();
      const updatedUser = {
        ...(cur || {}),
        ...mapServerUser(dash.user),
        gpa: Number(dash.cumulativeGpa || 0),
        hasGoldFrame: Boolean(ghSummary?.profile?.hasGoldFrame),
        activeTitle: ghSummary?.profile?.activeTitle || null,
      };
      setCurrentUser(updatedUser);

      writeJSON(KEYS.SERVER_SCHEDULE, dash.todaySchedule || []);
      writeJSON(KEYS.SERVER_JOURNAL, journal || []);
      writeJSON(KEYS.SERVER_TRANSCRIPT, transcript || null);
      writeJSON(KEYS.SERVER_ALERTS, Array.isArray(alerts) ? alerts : []);
      writeJSON(KEYS.SERVER_MATERIALS, (Array.isArray(materials) ? materials : []).map((m) => ({
        ...m,
        url: buildApiUrl(m.downloadUrl),
      })));
      writeJSON(KEYS.SERVER_TEACHERS, Array.isArray(teachers) ? teachers : []);

      const mappedTasks = (assignments || []).map((a) => {
        const dl = formatDaysLeft(a.dueAt);
        const sub = a.latestSubmission;
        const isSent = a.myStatus === 'SUBMITTED' || a.myStatus === 'GRADED';
        const teacherFiles = (a.attachments || []).map((f) => ({
          id: f.id,
          fileName: f.fileName,
          sizeBytes: f.sizeBytes || 0,
          url: buildApiUrl(f.downloadUrl),
        }));
        const submittedFiles = (sub?.files || []).map((f) => ({
          id: f.id,
          fileName: f.fileName,
          sizeBytes: f.sizeBytes || 0,
          url: buildApiUrl(f.downloadUrl),
        }));
        const allSubNames = submittedFiles.length
          ? submittedFiles.map((f) => f.fileName).join(', ')
          : (sub?.originalFileName || '');

        return {
          id: a.id,
          serverBacked: true,
          subjectId: a.subjectId,
          subjectCode: a.subjectCode,
          subject: a.subjectName,
          subjectRu: a.subjectName,
          teacherName: a.teacherName,
          personal: Boolean(a.personal),
          targetStudentName: a.targetStudentName || null,
          title: a.title,
          titleRu: a.title,
          description: a.description || '',
          due: dl.dueKk,
          dueRu: dl.dueRu,
          dueIso: a.dueAt,
          format: a.allowedFormats || 'PDF,PY,DOCX,ZIP,PNG,JPG',
          teacherFiles,
          daysLeft: a.myStatus === 'RETURNED' ? 'Қайта өңдеуге' : dl.kk,
          daysLeftRu: a.myStatus === 'RETURNED' ? 'На доработку' : dl.ru,
          status: isSent ? 'sent' : 'open',
          myStatus: a.myStatus,
          extensionStatus: a.extensionStatus || null,
          maxScore: a.maxScore || 100,
          fileName: allSubNames || (sub?.studentNote ? 'Комментарий' : ''),
          submittedFiles,
          studentNote: sub?.studentNote || '',
          hasFile: Boolean(submittedFiles.length || sub?.hasFile),
          submissionId: sub?.id || null,
          attemptNumber: sub?.attemptNumber || 0,
          graded: a.myStatus === 'GRADED',
          returned: a.myStatus === 'RETURNED',
          score: sub?.score ?? null,
          comment: sub?.teacherComment || '',
          priorityReview: Boolean(sub?.priorityReview),
        };
      });
      writeJSON(KEYS.TASKS, mappedTasks);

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

      if (Array.isArray(dash.announcements)) {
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
          hasGoldFrame: Boolean(ghSummary.profile.hasGoldFrame),
          activeTitle: ghSummary.profile.activeTitle || null,
          streakClaimedToday: Boolean(ghSummary.profile.streakClaimedToday),
        };
        writeJSON(getGameHubKey(updatedUser.email), nextGh);
        localStorage.setItem('smartstudent_streak_days', String(ghSummary.profile.streakDays || 1));
        writeJSON(KEYS.SERVER_LEADERBOARD, ghSummary.leaderboard || []);
      }

      window.dispatchEvent(new CustomEvent('smartstudent:synced'));
      return true;
    } catch {
      return false;
    }
  }

  async function submitTaskToServer(assignmentId, filesOrSingle, noteText, priorityReview = false) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user || !user.serverBacked) {
      return { ok: true, offline: true };
    }
    try {
      const fileList = Array.isArray(filesOrSingle)
        ? filesOrSingle.filter(Boolean)
        : (filesOrSingle ? [filesOrSingle] : []);

      const fd = new FormData();
      for (const f of fileList) {
        fd.append('files', f);
      }
      const cleanNote = (noteText || '').trim();
      if (cleanNote) fd.append('note', cleanNote);
      else if (!fileList.length) fd.append('note', 'Решение отправлено через кабинет студента');
      if (priorityReview) fd.append('priorityReview', 'true');

      const sub = await apiRequest(`/api/assignments/${assignmentId}/submissions`, {
        method: 'POST',
        body: fd,
      });
      await syncStudentFromServer();
      return { ok: true, submission: sub };
    } catch (err) {
      return { ok: false, message: err.message || 'Ошибка загрузки файлов на сервер' };
    }
  }

  async function requestExtensionOnServer(assignmentId, reason) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user || !user.serverBacked) {
      return { ok: true, offline: true };
    }
    try {
      const dto = await apiRequest(`/api/assignments/${assignmentId}/extension`, {
        method: 'POST',
        body: JSON.stringify({ reason: reason || 'Запрос на продление дедлайна (+24ч)' }),
      });
      await syncStudentFromServer();
      return { ok: true, extension: dto };
    } catch (err) {
      return { ok: false, message: err.message || 'Не удалось отправить запрос на продление' };
    }
  }

  async function bookConsultationOnServer(teacherIdOrName, slotLabel, question) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user || !user.serverBacked) return { ok: true, offline: true };
    let teacherId = Number(teacherIdOrName);
    if (!teacherId || Number.isNaN(teacherId)) {
      const list = readJSON(KEYS.SERVER_TEACHERS, []);
      const found = list.find((t) => t.fullName === teacherIdOrName || (t.fullName && teacherIdOrName && t.fullName.includes(teacherIdOrName)));
      teacherId = found ? found.id : (String(teacherIdOrName || '').includes('Омарова') ? 5 : 4);
    }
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

  async function submitAttendancePinServer(pinCode) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user?.serverBacked) {
      const res = markAttendanceByPin(user?.email, user?.name, user?.group, pinCode);
      return { ok: res.ok, offline: true, reason: res.reason };
    }
    try {
      const resp = await apiRequest('/api/attendance/check-in', {
        method: 'POST',
        body: JSON.stringify({ pinCode: String(pinCode || '').trim() }),
      });
      await syncStudentFromServer();
      return { ok: true, data: resp };
    } catch (err) {
      return { ok: false, message: err.message || 'Неверный или истёкший PIN-код' };
    }
  }

  async function markAlertsReadServer() {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user?.serverBacked) return;
    try {
      await apiRequest('/api/alerts/read-all', { method: 'POST' });
      const list = readJSON(KEYS.SERVER_ALERTS, []).map((a) => ({ ...a, read: true }));
      writeJSON(KEYS.SERVER_ALERTS, list);
    } catch { /* ignore */ }
  }

  // ==================== TEACHER SERVER DATA HYDRATION & ACTIONS ====================
  async function syncTeacherFromServer() {
    if (!hasServerEndpoint()) return null;
    try {
      const me = await checkServerSession();
      if (!me || me.role !== 'teacher') return null;

      const [offerings, teacherAssignments, allSubs, extensions, consultations, anns, schedule, materials, activity] = await Promise.all([
        apiRequest('/api/teacher/offerings'),
        apiRequest('/api/teacher/assignments'),
        apiRequest('/api/teacher/submissions'),
        apiRequest('/api/teacher/extensions'),
        apiRequest('/api/consultations'),
        apiRequest('/api/announcements'),
        apiRequest('/api/schedule').catch(() => []),
        apiRequest('/api/materials').catch(() => []),
        apiRequest('/api/teacher/gamehub/activity').catch(() => null),
      ]);

      const normalizedTeacherAssignments = (teacherAssignments || []).map((a) => ({
        ...a,
        attachments: (a.attachments || []).map((f) => ({
          id: f.id,
          fileName: f.fileName,
          sizeBytes: f.sizeBytes || 0,
          url: buildApiUrl(f.downloadUrl),
        })),
      }));

      writeJSON(KEYS.TEACHER_OFFERINGS, offerings || []);
      writeJSON(KEYS.TEACHER_ASSIGNMENTS, normalizedTeacherAssignments);
      writeJSON(KEYS.CONSULTATIONS, consultations || []);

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
            subjectName: off.subjectName,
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

      const mappedSubs = (allSubs || []).map((s) => {
        const subFiles = (s.files || []).map((f) => ({
          id: f.id,
          fileName: f.fileName,
          mimeType: f.mimeType || '',
          sizeBytes: f.sizeBytes || 0,
          url: buildApiUrl(f.downloadUrl),
        }));
        const filesSummary = subFiles.length
          ? `[Прикреплено файлов (${subFiles.length}): ${subFiles.map((f) => f.fileName).join(', ')}]`
          : (s.originalFileName ? `[Прикреплён файл: ${s.originalFileName}]` : '');

        return {
          id: s.id,
          assignmentId: s.assignmentId,
          assignmentTitle: s.assignmentTitle || `Задание #${s.assignmentId}`,
          subjectName: s.subjectName || '',
          studentId: s.studentId,
          student: s.studentName,
          email: '',
          group: s.groupCode || '',
          attemptNumber: s.attemptNumber || 1,
          task: `${s.subjectName ? s.subjectName + ' · ' : ''}${s.assignmentTitle || 'Задание'} (попытка #${s.attemptNumber || 1})`,
          code: s.studentNote
            ? `${s.studentNote}${filesSummary ? `\n${filesSummary}` : ''}`
            : (filesSummary || 'Без текстового комментария'),
          hasFile: Boolean(subFiles.length || s.hasFile),
          files: subFiles,
          fileName: s.originalFileName || '',
          fileUrl: s.hasFile ? buildApiUrl(`/api/submissions/${s.id}/file`) : '',
          rawStatus: s.status,
          graded: s.status === 'GRADED',
          returned: s.status === 'RETURNED',
          score: s.score ?? '',
          comment: s.teacherComment || '',
          priorityReview: Boolean(s.priorityReview),
        };
      });
      writeJSON(KEYS.SUBMISSIONS, mappedSubs);

      if (Array.isArray(extensions)) {
        writeJSON(KEYS.SCROLLS, extensions.map((er) => ({
          id: er.id,
          assignmentId: er.assignmentId,
          student: er.studentName,
          groupCode: er.groupCode,
          email: '',
          task: `${er.groupCode} · ${er.subjectName}: ${er.assignmentTitle} (+24ч)`,
          reason: er.reason,
          status: er.status.toLowerCase(),
        })));
      }

      if (Array.isArray(anns)) {
        writeJSON(KEYS.ANNOUNCEMENTS, anns.map((a) => ({
          id: a.id,
          title: a.title,
          titleRu: a.title,
          body: a.body,
          bodyRu: a.body,
          subjectName: a.subjectName || 'Общее',
          date: a.createdAt ? new Date(a.createdAt).toLocaleDateString('ru-RU') : '',
          author: a.authorName,
        })));
      }

      writeJSON(KEYS.SERVER_SCHEDULE, Array.isArray(schedule) ? schedule : []);
      writeJSON(KEYS.SERVER_MATERIALS, (Array.isArray(materials) ? materials : []).map((m) => ({
        ...m,
        url: buildApiUrl(m.downloadUrl),
      })));
      if (activity) writeJSON(KEYS.TEACHER_ACTIVITY, activity);

      return { offerings, groupsMap, submissions: mappedSubs, assignments: teacherAssignments, schedule, materials, activity };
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
          teacherComment: comment || (status === 'RETURNED' ? 'Возвращено на доработку' : 'Проверено преподавателем'),
          status,
        }),
      });
      await syncTeacherFromServer();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  async function teacherCreateAssignmentServer(payload) {
    const user = getCurrentUser();
    const { offeringId, targetStudentId, title, description, dueDateStr, maxScore, allowedFormats, files } = payload;
    if (!hasServerEndpoint() || !user?.serverBacked || !offeringId) return { ok: true, offline: true };

    let dueIso;
    if (dueDateStr && dueDateStr.includes('T')) {
      dueIso = new Date(dueDateStr).toISOString();
    } else if (dueDateStr && /^\d{4}-\d{2}-\d{2}$/.test(dueDateStr)) {
      dueIso = `${dueDateStr}T18:00:00Z`;
    } else {
      dueIso = new Date(Date.now() + 5 * 86400000).toISOString();
    }

    const cleanDesc = (description || '').trim() || 'Ознакомьтесь с требованиями задания и прикрепите решение.';
    const cleanMax = Math.max(1, Math.min(1000, Number(maxScore) || 100));
    const cleanFormats = (allowedFormats || 'PDF,PY,DOCX,ZIP,PNG,JPG,SQL,TXT').trim();
    const fileList = Array.isArray(files) ? files.filter(Boolean) : [];

    try {
      let created;
      if (fileList.length > 0) {
        const fd = new FormData();
        fd.append('courseOfferingId', String(Number(offeringId)));
        if (targetStudentId) fd.append('targetStudentId', String(Number(targetStudentId)));
        fd.append('title', title.trim());
        fd.append('description', cleanDesc);
        fd.append('dueAt', dueIso);
        fd.append('maxScore', String(cleanMax));
        fd.append('allowedFormats', cleanFormats);
        for (const f of fileList) {
          fd.append('files', f);
        }
        created = await apiRequest('/api/teacher/assignments', {
          method: 'POST',
          body: fd,
        });
      } else {
        created = await apiRequest('/api/teacher/assignments', {
          method: 'POST',
          body: JSON.stringify({
            courseOfferingId: Number(offeringId),
            targetStudentId: targetStudentId ? Number(targetStudentId) : null,
            title: title.trim(),
            description: cleanDesc,
            dueAt: dueIso,
            maxScore: cleanMax,
            allowedFormats: cleanFormats,
          }),
        });
      }
      await syncTeacherFromServer();
      return { ok: true, assignment: created };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  async function teacherAttachAssignmentFilesServer(assignmentId, files) {
    const user = getCurrentUser();
    const fileList = Array.isArray(files) ? files.filter(Boolean) : [];
    if (!fileList.length) return { ok: false, message: 'Выберите файлы' };
    if (!hasServerEndpoint() || !user?.serverBacked || !assignmentId) return { ok: true, offline: true };
    try {
      const fd = new FormData();
      for (const f of fileList) {
        fd.append('files', f);
      }
      await apiRequest(`/api/teacher/assignments/${assignmentId}/files`, {
        method: 'POST',
        body: fd,
      });
      await syncTeacherFromServer();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  async function teacherDeleteAssignmentServer(assignmentId) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user?.serverBacked || !assignmentId) return { ok: true, offline: true };
    try {
      await apiRequest(`/api/teacher/assignments/${assignmentId}`, { method: 'DELETE' });
      await syncTeacherFromServer();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  async function teacherResolveExtensionServer(requestId, status) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user?.serverBacked || !requestId) return { ok: true, offline: true };
    try {
      await apiRequest(`/api/teacher/extensions/${requestId}/resolve`, {
        method: 'POST',
        body: JSON.stringify({ status: status.toUpperCase() }),
      });
      await syncTeacherFromServer();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  async function teacherUpdateConsultationServer(consultationId, status) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user?.serverBacked || !consultationId) return { ok: true, offline: true };
    try {
      await apiRequest(`/api/teacher/consultations/${consultationId}/status`, {
        method: 'POST',
        body: JSON.stringify({ status: status.toUpperCase() }),
      });
      await syncTeacherFromServer();
      return { ok: true };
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

  // ==================== V7 DAILY TOOL TEACHER & GAME HUB SERVER CALLS ====================
  function getServerTeachers() { return readJSON(KEYS.SERVER_TEACHERS, []); }
  function getServerMaterials() { return readJSON(KEYS.SERVER_MATERIALS, []); }
  function getServerAlerts() { return readJSON(KEYS.SERVER_ALERTS, []); }
  function getTeacherActivityCache() { return readJSON(KEYS.TEACHER_ACTIVITY, null); }

  async function teacherEditAssignmentServer(assignmentId, payload) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user?.serverBacked || !assignmentId) return { ok: true, offline: true };
    const { title, description, dueDateStr, maxScore, allowedFormats } = payload;
    let dueIso;
    if (dueDateStr && dueDateStr.includes('T')) {
      dueIso = new Date(dueDateStr).toISOString();
    } else if (dueDateStr && /^\d{4}-\d{2}-\d{2}$/.test(dueDateStr)) {
      dueIso = `${dueDateStr}T18:00:00Z`;
    } else {
      dueIso = new Date(Date.now() + 5 * 86400000).toISOString();
    }
    try {
      const updated = await apiRequest(`/api/teacher/assignments/${assignmentId}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: (title || '').trim(),
          description: (description || '').trim() || 'Ознакомьтесь с требованиями задания и прикрепите решение.',
          dueAt: dueIso,
          maxScore: Math.max(1, Math.min(1000, Number(maxScore) || 100)),
          allowedFormats: (allowedFormats || 'PDF,PY,DOCX,ZIP,PNG,JPG,SQL,TXT').trim(),
        }),
      });
      await syncTeacherFromServer();
      return { ok: true, assignment: updated };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  async function teacherFetchAssignmentStatusServer(assignmentId) {
    if (!hasServerEndpoint() || !getCurrentUser()?.serverBacked || !assignmentId) return [];
    try {
      return await apiRequest(`/api/teacher/assignments/${assignmentId}/status`);
    } catch {
      return [];
    }
  }

  async function teacherStartAttSessionServer(offeringId, durationMinutes = 15) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user?.serverBacked || !offeringId) return { ok: false, offline: true };
    try {
      const session = await apiRequest(`/api/teacher/offerings/${offeringId}/attendance-session?durationMinutes=${durationMinutes}`, {
        method: 'POST',
      });
      return { ok: true, session };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  async function teacherFetchAttSessionServer(offeringId) {
    if (!hasServerEndpoint() || !getCurrentUser()?.serverBacked || !offeringId) return null;
    try {
      return await apiRequest(`/api/teacher/offerings/${offeringId}/attendance-session`);
    } catch {
      return null;
    }
  }

  async function teacherSendAlertServer(studentId, title, body) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user?.serverBacked || !studentId) return { ok: false, offline: true };
    try {
      const alert = await apiRequest('/api/teacher/alerts', {
        method: 'POST',
        body: JSON.stringify({ studentId: Number(studentId), title: title.trim(), body: body.trim() }),
      });
      return { ok: true, alert };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  async function teacherCreateMaterialServer({ offeringId, title, description, file }) {
    const user = getCurrentUser();
    if (!hasServerEndpoint() || !user?.serverBacked) return { ok: false, offline: true };
    if (!file) return { ok: false, message: 'Выберите файл для загрузки' };
    try {
      const fd = new FormData();
      if (offeringId) fd.append('courseOfferingId', String(Number(offeringId)));
      fd.append('title', title.trim());
      if (description) fd.append('description', description.trim());
      fd.append('file', file);
      const created = await apiRequest('/api/teacher/materials', { method: 'POST', body: fd });
      await syncTeacherFromServer();
      return { ok: true, material: created };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  async function teacherDeleteMaterialServer(materialId) {
    if (!hasServerEndpoint() || !getCurrentUser()?.serverBacked || !materialId) return { ok: false };
    try {
      await apiRequest(`/api/teacher/materials/${materialId}`, { method: 'DELETE' });
      await syncTeacherFromServer();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  async function teacherCreateQuizQuestionServer(payload) {
    if (!hasServerEndpoint() || !getCurrentUser()?.serverBacked) return { ok: false };
    try {
      const q = await apiRequest('/api/teacher/quiz-questions', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await syncTeacherFromServer();
      return { ok: true, question: q };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  async function teacherDeleteQuizQuestionServer(questionId) {
    if (!hasServerEndpoint() || !getCurrentUser()?.serverBacked || !questionId) return { ok: false };
    try {
      await apiRequest(`/api/teacher/quiz-questions/${questionId}`, { method: 'DELETE' });
      await syncTeacherFromServer();
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  // ==================== GAME HUB SERVER SYNC (ANTI-CHEAT) ====================
  function applyServerGhProfileToCache(profile) {
    const user = getCurrentUser();
    if (!user || !profile) return;
    const curGh = getGameHubState(user.email);
    curGh.xp = profile.xp;
    curGh.lvl = profile.level;
    curGh.gold = profile.crowns;
    curGh.hasGoldFrame = Boolean(profile.hasGoldFrame);
    curGh.activeTitle = profile.activeTitle || null;
    curGh.streakClaimedToday = Boolean(profile.streakClaimedToday);
    curGh.streakFreezeCount = Number(profile.streakFreezeCount || 0);
    curGh.hintCharges = Number(profile.hintCharges || 0);
    writeJSON(getGameHubKey(user.email), curGh);
    localStorage.setItem('smartstudent_streak_days', String(profile.streakDays || 1));
    user.hasGoldFrame = Boolean(profile.hasGoldFrame);
    user.activeTitle = profile.activeTitle || null;
    user.streakFreezeCount = Number(profile.streakFreezeCount || 0);
    user.hintCharges = Number(profile.hintCharges || 0);
    setCurrentUser(user);
  }

  async function syncGameHubSummaryFromServer() {
    if (!hasServerEndpoint()) return null;
    try {
      const me = await checkServerSession();
      if (!me || me.role !== 'student') return null;
      const summary = await apiRequest('/api/gamehub/summary');
      if (summary?.profile) {
        applyServerGhProfileToCache(summary.profile);
        writeJSON(KEYS.SERVER_LEADERBOARD, summary.leaderboard || []);
      }
      return summary;
    } catch {
      return null;
    }
  }

  async function fetchQuizQuestionsServer(subjectId, limit = 5) {
    if (!hasServerEndpoint() || !getCurrentUser()?.serverBacked) return [];
    const qs = subjectId ? `?subjectId=${subjectId}&limit=${limit}` : `?limit=${limit}`;
    return apiRequest(`/api/gamehub/quiz${qs}`);
  }

  async function submitQuizServer(subjectId, answers) {
    const res = await apiRequest('/api/gamehub/quiz/submit', {
      method: 'POST',
      body: JSON.stringify({ subjectId: subjectId || null, answers }),
    });
    if (res?.profile) applyServerGhProfileToCache(res.profile);
    return res;
  }

  async function claimDailyStreakServer() {
    const res = await apiRequest('/api/gamehub/streak/claim', { method: 'POST' });
    if (res?.profile) applyServerGhProfileToCache(res.profile);
    return res;
  }

  async function recordStudySessionServer(mode, score) {
    const res = await apiRequest('/api/gamehub/study-session', {
      method: 'POST',
      body: JSON.stringify({ mode, score }),
    });
    if (res?.profile) applyServerGhProfileToCache(res.profile);
    return res;
  }

  async function buyGameHubItemServer(itemCode) {
    const res = await apiRequest('/api/gamehub/shop/buy', {
      method: 'POST',
      body: JSON.stringify({ itemCode }),
    });
    if (res?.profile) applyServerGhProfileToCache(res.profile);
    return res;
  }

  async function customizeGameHubProfileServer(enableGoldFrame, activeTitle) {
    const res = await apiRequest('/api/gamehub/profile/customize', {
      method: 'POST',
      body: JSON.stringify({ enableGoldFrame, activeTitle }),
    });
    if (res) applyServerGhProfileToCache(res);
    return res;
  }

  // ==================== V8: DUELS, LIVE QUIZ, MINI-GAMES & RAID ====================
  async function fetchGameHubPeersServer() {
    if (!hasServerEndpoint() || !getCurrentUser()?.serverBacked) return [];
    return apiRequest('/api/gamehub/peers');
  }

  async function fetchDuelsServer() {
    if (!hasServerEndpoint() || !getCurrentUser()?.serverBacked) return [];
    return apiRequest('/api/gamehub/duels');
  }

  async function createDuelServer(opponentId, subjectId, stakeCrowns = 0) {
    const play = await apiRequest('/api/gamehub/duels', {
      method: 'POST',
      body: JSON.stringify({ opponentId, subjectId: subjectId || null, stakeCrowns: Number(stakeCrowns || 0) }),
    });
    await syncGameHubSummaryFromServer();
    return play;
  }

  async function playDuelServer(duelId) {
    return apiRequest(`/api/gamehub/duels/${duelId}/play`);
  }

  async function submitDuelServer(duelId, answers, durationMs) {
    const res = await apiRequest(`/api/gamehub/duels/${duelId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers, durationMs }),
    });
    if (res?.profile) applyServerGhProfileToCache(res.profile);
    return res;
  }

  async function cancelDuelServer(duelId) {
    const list = await apiRequest(`/api/gamehub/duels/${duelId}/cancel`, { method: 'POST' });
    await syncGameHubSummaryFromServer();
    return list;
  }

  async function joinLiveQuizServer(pin) {
    return apiRequest(`/api/gamehub/live-quiz/join?pin=${encodeURIComponent(String(pin || '').trim())}`);
  }

  async function answerLiveQuizServer(sessionId, questionId, selectedIndex, responseTimeMs) {
    return apiRequest(`/api/gamehub/live-quiz/${sessionId}/answer`, {
      method: 'POST',
      body: JSON.stringify({ questionId, selectedIndex, responseTimeMs }),
    });
  }

  async function fetchBugHunterServer() {
    return apiRequest('/api/gamehub/minigames/bug-hunter');
  }

  async function submitBugHunterServer(answers) {
    const res = await apiRequest('/api/gamehub/minigames/bug-hunter', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
    if (res?.profile) applyServerGhProfileToCache(res.profile);
    return res;
  }

  async function fetchTrueFalseServer() {
    return apiRequest('/api/gamehub/minigames/true-false');
  }

  async function submitTrueFalseServer(answers) {
    const res = await apiRequest('/api/gamehub/minigames/true-false', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
    if (res?.profile) applyServerGhProfileToCache(res.profile);
    return res;
  }

  async function fetchCodeBlocksServer() {
    return apiRequest('/api/gamehub/minigames/code-blocks');
  }

  async function submitCodeBlocksServer(answers) {
    const res = await apiRequest('/api/gamehub/minigames/code-blocks', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
    if (res?.profile) applyServerGhProfileToCache(res.profile);
    return res;
  }

  async function fetchWordleStatusServer() {
    return apiRequest('/api/gamehub/wordle');
  }

  async function submitWordleGuessServer(guess, attemptNumber) {
    const res = await apiRequest('/api/gamehub/wordle/guess', {
      method: 'POST',
      body: JSON.stringify({ guess, attemptNumber }),
    });
    if (res?.profile) applyServerGhProfileToCache(res.profile);
    return res;
  }

  async function useHint5050Server(questionId) {
    const res = await apiRequest('/api/gamehub/quiz/hint-5050', {
      method: 'POST',
      body: JSON.stringify({ questionId }),
    });
    const u = getCurrentUser();
    if (u && typeof res?.remainingCharges === 'number') {
      const curGh = getGameHubState(u.email);
      curGh.hintCharges = res.remainingCharges;
      writeJSON(getGameHubKey(u.email), curGh);
      u.hintCharges = res.remainingCharges;
      setCurrentUser(u);
    }
    return res;
  }

  async function sendKudosServer(recipientId, amount, note) {
    const res = await apiRequest('/api/gamehub/kudos/send', {
      method: 'POST',
      body: JSON.stringify({ recipientId, amount: Number(amount), note: note || '' }),
    });
    if (res?.profile) applyServerGhProfileToCache(res.profile);
    return res;
  }

  async function fetchRaidSummaryServer() {
    return apiRequest('/api/gamehub/raid-summary');
  }

  async function teacherStartLiveQuizServer(courseOfferingId) {
    return apiRequest('/api/teacher/live-quiz/start', {
      method: 'POST',
      body: JSON.stringify({ courseOfferingId: Number(courseOfferingId) }),
    });
  }

  async function teacherGetActiveLiveQuizServer() {
    if (!hasServerEndpoint() || !getCurrentUser()?.serverBacked) return null;
    return apiRequest('/api/teacher/live-quiz/active');
  }

  async function teacherGetLiveQuizServer(sessionId) {
    return apiRequest(`/api/teacher/live-quiz/${sessionId}`);
  }

  async function teacherNextLiveQuizServer(sessionId) {
    return apiRequest(`/api/teacher/live-quiz/${sessionId}/next`, { method: 'POST' });
  }

  async function teacherFinishLiveQuizServer(sessionId) {
    return apiRequest(`/api/teacher/live-quiz/${sessionId}/finish`, { method: 'POST' });
  }

  // ==================== HELPERS ====================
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
      // Server rewards are granted via verified server actions (submissions, grades, quiz, attendance)
    }
    return gh;
  }

  function getServerJournal() { return readJSON(KEYS.SERVER_JOURNAL, []); }
  function getServerSchedule() { return readJSON(KEYS.SERVER_SCHEDULE, []); }
  function getServerTranscript() { return readJSON(KEYS.SERVER_TRANSCRIPT, null); }
  function getServerLeaderboard() { return readJSON(KEYS.SERVER_LEADERBOARD, []); }
  function getTeacherOfferingsCache() { return readJSON(KEYS.TEACHER_OFFERINGS, []); }
  function getTeacherAssignmentsCache() { return readJSON(KEYS.TEACHER_ASSIGNMENTS, []); }
  function getConsultationsCache() { return readJSON(KEYS.CONSULTATIONS, []); }

  function getTasks() { return readJSON(KEYS.TASKS, DEFAULT_TASKS); }
  function saveTasks(tasks) { writeJSON(KEYS.TASKS, tasks); }
  function getSubmissions() { return readJSON(KEYS.SUBMISSIONS, DEFAULT_SUBMISSIONS); }
  function saveSubmissions(subs) { writeJSON(KEYS.SUBMISSIONS, subs); }
  function getAnnouncements() { return readJSON(KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS); }
  function saveAnnouncements(list) { writeJSON(KEYS.ANNOUNCEMENTS, list); }
  function getScrolls() { return readJSON(KEYS.SCROLLS, DEFAULT_SCROLLS); }
  function saveScrolls(list) { writeJSON(KEYS.SCROLLS, list); }

  function requestTimeScroll(studentName, email, taskLabel) {
    const scrolls = getScrolls();
    scrolls.unshift({
      id: Date.now(),
      student: studentName || 'Студент',
      email: email || '',
      task: taskLabel || 'Зертханалық жұмыс (+24с)',
      status: 'pending',
    });
    saveScrolls(scrolls);
    return scrolls;
  }

  function getTeacherGroups() { return readJSON(KEYS.TEACHER_GROUPS, DEFAULT_GROUPS); }
  function saveTeacherGroups(groups) { writeJSON(KEYS.TEACHER_GROUPS, groups); }
  function getTeacherTotalGold() { return Number(localStorage.getItem(KEYS.TEACHER_GOLD) || '0'); }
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

  function saveNotes(notes, email) { writeJSON(getNotesKey(email), notes); }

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
      if (cleanPin !== String(sess.pin)) return { ok: false, reason: 'wrong_pin' };
      if (Array.isArray(sess.checkedEmails) && sess.checkedEmails.includes(targetEmail)) {
        return { ok: false, reason: 'already_marked' };
      }
      sess.checkedEmails = [...(sess.checkedEmails || []), targetEmail];
      writeJSON(KEYS.ATT_SESSION, sess);
    } else {
      return { ok: false, reason: 'no_session' };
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

  function getAlerts() { return readJSON(KEYS.ALERTS, []); }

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

  function resetDemoState() {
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
    formatFileSize,
    apiRequest,
    fetchAvailableGroups,
    apiLogin,
    apiRegister,
    checkServerSession,
    apiLogout,
    apiChangePassword,
    syncStudentFromServer,
    submitTaskToServer,
    requestExtensionOnServer,
    bookConsultationOnServer,
    submitAttendancePinServer,
    markAlertsReadServer,
    syncTeacherFromServer,
    teacherUpdateAttendanceServer,
    teacherUpdateScoreServer,
    teacherGradeSubmissionServer,
    teacherCreateAssignmentServer,
    teacherEditAssignmentServer,
    teacherFetchAssignmentStatusServer,
    teacherAttachAssignmentFilesServer,
    teacherDeleteAssignmentServer,
    teacherResolveExtensionServer,
    teacherUpdateConsultationServer,
    teacherCreateAnnouncementServer,
    teacherRewardStudentServer,
    teacherStartAttSessionServer,
    teacherFetchAttSessionServer,
    teacherSendAlertServer,
    teacherCreateMaterialServer,
    teacherDeleteMaterialServer,
    teacherCreateQuizQuestionServer,
    teacherDeleteQuizQuestionServer,
    syncGameHubSummaryFromServer,
    fetchQuizQuestionsServer,
    submitQuizServer,
    claimDailyStreakServer,
    recordStudySessionServer,
    buyGameHubItemServer,
    customizeGameHubProfileServer,
    fetchGameHubPeersServer,
    fetchDuelsServer,
    createDuelServer,
    playDuelServer,
    submitDuelServer,
    cancelDuelServer,
    joinLiveQuizServer,
    answerLiveQuizServer,
    fetchBugHunterServer,
    submitBugHunterServer,
    fetchTrueFalseServer,
    submitTrueFalseServer,
    fetchCodeBlocksServer,
    submitCodeBlocksServer,
    fetchWordleStatusServer,
    submitWordleGuessServer,
    useHint5050Server,
    sendKudosServer,
    fetchRaidSummaryServer,
    teacherStartLiveQuizServer,
    teacherGetActiveLiveQuizServer,
    teacherGetLiveQuizServer,
    teacherNextLiveQuizServer,
    teacherFinishLiveQuizServer,
    getServerJournal,
    getServerSchedule,
    getServerTranscript,
    getServerLeaderboard,
    getServerTeachers,
    getServerMaterials,
    getServerAlerts,
    getTeacherActivityCache,
    getTeacherOfferingsCache,
    getTeacherAssignmentsCache,
    getConsultationsCache,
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
