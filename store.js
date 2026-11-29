// ==================== SMARTSTUDENT SHARED DATA STORE ====================
// Единый слой хранения и синхронизации между index.html, teacher.html и gamehub.html

window.SmartStore = (function () {
  const KEYS = {
    USER: 'smartstudent_current_user',
    TASKS: 'smartstudent_tasks_v3',
    SUBMISSIONS: 'smartstudent_submissions_v2',
    ANNOUNCEMENTS: 'smartstudent_announcements_v3',
    SCROLLS: 'smartstudent_scrolls_v2',
    TEACHER_GROUPS: 'smartstudent_teacher_groups_v2',
    TEACHER_GOLD: 'smartstudent_teacher_gold_v2',
    ALERTS: 'smartstudent_alerts_v1',
    ATT_SESSION: 'smartstudent_att_session_v1',
    THEME: 'smartstudent-theme',
    LANG: 'smartstudent_lang',
  };

  const ACCOUNTS = [
    { email: 'nurbi@arqa.edu.kz', pass: '1234', role: 'student', name: 'Нұрби Шамшиден', group: '2ПО-225', course: '2-курс', gpa: 3.85 },
    { email: 'aidana.sarsen@arqa.edu.kz', pass: '1234', role: 'student', name: 'Айдана Сәрсен', group: 'IT-24-2', course: '2-курс', gpa: 3.80 },
    { email: 'teacher@arqa.edu.kz', pass: 'admin', role: 'teacher', name: 'Данияр Әбілов', group: 'IT кафедрасы', title: 'ағай' },
    { email: 'omarova@arqa.edu.kz', pass: 'math123', role: 'teacher', name: 'Айсұлу Омарова', group: 'Математика кафедрасы', title: 'апай' },
    { email: 'kasym@arqa.edu.kz', pass: 'eng123', role: 'teacher', name: 'Меруерт Қасым', group: 'Шет тілдері кафедрасы', title: 'апай' },
  ];

  const DEFAULT_GROUPS = {
    '2ПО-225': [
      { id: 1, name: 'Нұрби Шамшиден', email: 'nurbi@arqa.edu.kz', att: 'p', l1: 95, l2: 92, rk: 94 },
      { id: 2, name: 'Әлихан Болат', email: 'alikhan@arqa.edu.kz', att: 'l', l1: 65, l2: 58, rk: 62 },
      { id: 3, name: 'Диана Нұрлан', email: 'diana@arqa.edu.kz', att: 'p', l1: 91, l2: 89, rk: 93 },
      { id: 4, name: 'Тимур Қайрат', email: 'timur@arqa.edu.kz', att: 'a', l1: 50, l2: 45, rk: 55 },
      { id: 5, name: 'Санжар Мұрат', email: 'sanzhar@arqa.edu.kz', att: 'p', l1: 86, l2: 84, rk: 88 },
    ],
    'IT-24-2': [
      { id: 11, name: 'Айдана Сәрсен', email: 'aidana.sarsen@arqa.edu.kz', att: 'p', l1: 94, l2: 96, rk: 92 },
      { id: 12, name: 'Мадина Ерлан', email: 'madina@arqa.edu.kz', att: 'p', l1: 98, l2: 95, rk: 97 },
      { id: 13, name: 'Арман Серік', email: 'arman@arqa.edu.kz', att: 'p', l1: 79, l2: 82, rk: 80 },
      { id: 14, name: 'Ерасыл Бақыт', email: 'yerasyl@arqa.edu.kz', att: 'a', l1: 55, l2: 60, rk: 58 },
    ],
  };

  const DEFAULT_TASKS = [
    {
      id: 101,
      subject: 'Жоғары математика',
      subjectRu: 'Высшая математика',
      title: 'Туындыға арналған 10 есеп',
      titleRu: '10 задач на производные',
      due: '13 қараша · 17:00',
      dueRu: '13 ноября · 17:00',
      format: 'PDF / DOCX',
      daysLeft: '4 күн қалды',
      daysLeftRu: 'Осталось 4 дня',
      status: 'open',
      fileName: '',
    },
    {
      id: 102,
      subject: 'Академиялық ағылшын тілі',
      subjectRu: 'Академический английский',
      title: 'Менің мамандығым: эссе (250 сөз)',
      titleRu: 'Моя специальность: эссе (250 слов)',
      due: '16 қараша · 18:00',
      dueRu: '16 ноября · 18:00',
      format: 'DOCX',
      daysLeft: '7 күн қалды',
      daysLeftRu: 'Осталось 7 дней',
      status: 'open',
      fileName: '',
    },
    {
      id: 103,
      subject: 'Бағдарламалау негіздері',
      subjectRu: 'Основы программирования',
      title: 'Python: тізімдер мен циклдер',
      titleRu: 'Python: списки и циклы',
      due: '8 қараша',
      dueRu: '8 ноября',
      format: 'PY',
      daysLeft: 'Тексерілуде',
      daysLeftRu: 'На проверке',
      status: 'sent',
      fileName: 'lab3_python.py',
    },
  ];

  const DEFAULT_SUBMISSIONS = [
    {
      id: 201,
      student: 'Нұрби Шамшиден',
      email: 'nurbi@arqa.edu.kz',
      group: '2ПО-225',
      task: 'Лаба №4: Python циклдері',
      code: 'nums = [x**2 for x in range(1, 6)]\nprint("Квадраттар:", nums)',
      graded: false,
      score: '',
      comment: '',
    },
    {
      id: 202,
      student: 'Айдана Сәрсен',
      email: 'aidana.sarsen@arqa.edu.kz',
      group: 'IT-24-2',
      task: 'Лаба №4: Python циклдері',
      code: 'def sum_even(n):\n    return sum(i for i in range(n+1) if i % 2 == 0)',
      graded: false,
      score: '',
      comment: '',
    },
  ];

  const DEFAULT_ANNOUNCEMENTS = [
    {
      id: 1,
      title: 'Келесі аптада аралық бақылау (РК-2)',
      titleRu: 'На следующей неделе рубежный контроль (РК-2)',
      body: 'Python және SQL бойынша барлық лабаларды жұмаға дейін тапсырыңыздар.',
      bodyRu: 'Сдайте все лабораторные работы по Python и SQL до пятницы.',
      date: '28.11.2026',
      author: 'Данияр Әбілов',
    },
    {
      id: 2,
      title: 'Стартап идеяңды таныстыр!',
      titleRu: 'Представь свою стартап-идею!',
      body: '14 қараша, 15:00 · Коворкинг · Өтінімдер 12 қарашаға дейін.',
      bodyRu: '14 ноября, 15:00 · Коворкинг · Приём заявок до 12 ноября.',
      date: '10.11.2026',
      author: 'Кампус',
    },
    {
      id: 3,
      title: 'Кітапханаға жаңа оқулықтар қосылды',
      titleRu: 'В библиотеку добавлены новые учебники',
      body: 'Бағдарламалау мен математика бойынша 12 тегін электронды басылым.',
      bodyRu: '12 бесплатных электронных изданий по программированию и математике.',
      date: '08.11.2026',
      author: 'Кітапхана',
    },
  ];

  const DEFAULT_SCROLLS = [
    { id: 301, student: 'Айдана Сәрсен', email: 'aidana.sarsen@arqa.edu.kz', task: 'Python: тізімдер мен циклдер (+24с)', status: 'pending' },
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
    const targetEmail = email || (getCurrentUser()?.role === 'student' ? getCurrentUser().email : 'nurbi@arqa.edu.kz');
    const gh = getGameHubState(targetEmail);
    gh.xp += xpAdd;
    gh.gold += goldAdd;
    while (gh.xp >= 1000) {
      gh.xp -= 1000;
      gh.lvl += 1;
    }
    saveGameHubState(gh, targetEmail);
    return gh;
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

  // ==================== ONE-CLICK TOURNAMENT DEMO RESET ====================
  function resetDemoState() {
    const keepKeys = new Set([KEYS.USER, KEYS.LANG, KEYS.THEME, 'smartstudent_theme_v2']);
    const toRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('smartstudent_') && !keepKeys.has(k)) {
        toRemove.push(k);
      }
    }
    toRemove.forEach((k) => localStorage.removeItem(k));
    sessionStorage.removeItem('smartstudent_demo_pin_used_nurbi@arqa.edu.kz');
    sessionStorage.removeItem('smartstudent_demo_pin_used_aidana.sarsen@arqa.edu.kz');
  }

  return {
    KEYS,
    ACCOUNTS,
    escapeHtml,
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
