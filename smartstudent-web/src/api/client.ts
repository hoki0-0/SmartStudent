export interface ApiErrorPayload {
  timestamp?: string;
  status: number;
  error?: string;
  message: string;
  path?: string;
  fieldErrors?: Record<string, string>;
}

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export interface UserInfo {
  id: number;
  email: string;
  fullName: string;
  role: 'STUDENT' | 'TEACHER' | 'ADMIN';
  groupCode: string | null;
  groupName: string | null;
  courseYear: number | null;
  studentCardNumber: string | null;
}

export interface SemesterDto {
  id: number;
  code: string;
  name: string;
  startDate: string;
  endDate: string;
  current: boolean;
}

export interface ScheduleEntryDto {
  id: number;
  courseOfferingId: number;
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  groupCode: string;
  teacherName: string;
  dayOfWeek: number;
  weekType: 'ALL' | 'ODD' | 'EVEN';
  startTime: string;
  endTime: string;
  room: string;
  lessonType: string;
}

export interface AttendanceSummaryDto {
  totalLessons: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  excusedCount: number;
  attendancePercent: number;
}

export interface JournalRowDto {
  enrollmentId: number;
  courseOfferingId: number;
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  credits: number;
  semesterCode: string;
  semesterName: string;
  teacherName: string;
  rk1Score: number;
  rk2Score: number;
  examScore: number | null;
  finalScore: number;
  letterGrade: string;
  gpaPoints: number;
  attendance: AttendanceSummaryDto;
  recentAttendance: { id: number; lessonDate: string; status: string }[];
}

export interface TranscriptDto {
  studentName: string;
  groupCode: string | null;
  studentCardNumber: string | null;
  totalCredits: number;
  cumulativeGpa: number;
  semesters: {
    semesterId: number;
    semesterCode: string;
    semesterName: string;
    totalCredits: number;
    semesterGpa: number;
    courses: {
      subjectCode: string;
      subjectName: string;
      credits: number;
      finalScore: number;
      letterGrade: string;
      gpaPoints: number;
      status: string;
    }[];
  }[];
}

export interface StudyPlanItemDto {
  id: number;
  semesterId: number;
  semesterCode: string;
  semesterName: string;
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  credits: number;
  planType: string;
  status: string;
}

export interface SubmissionDto {
  id: number;
  assignmentId: number;
  studentId: number;
  studentName: string;
  attemptNumber: number;
  status: 'SUBMITTED' | 'GRADED' | 'RETURNED';
  submittedAt: string;
  studentNote: string | null;
  originalFileName: string | null;
  detectedMimeType: string | null;
  fileSizeBytes: number | null;
  hasFile: boolean;
  score: number | null;
  teacherComment: string | null;
  gradedAt: string | null;
}

export interface StudentAssignmentDto {
  id: number;
  courseOfferingId: number;
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  groupCode: string;
  semesterId: number;
  semesterName: string;
  teacherName: string;
  title: string;
  description: string;
  dueAt: string;
  maxScore: number;
  allowedFormats: string;
  myStatus: 'NOT_SUBMITTED' | 'OVERDUE' | 'SUBMITTED' | 'GRADED' | 'RETURNED';
  latestSubmission: SubmissionDto | null;
}

export interface DashboardDto {
  user: UserInfo;
  currentSemester: SemesterDto | null;
  cumulativeGpa: number;
  overallAttendancePercent: number;
  pendingAssignmentsCount: number;
  todaySchedule: ScheduleEntryDto[];
  upcomingAssignments: StudentAssignmentDto[];
  announcements: {
    id: number;
    subjectName: string;
    authorName: string;
    title: string;
    body: string;
    createdAt: string;
  }[];
  gameHub: {
    xp: number;
    level: number;
    crowns: number;
    streakDays: number;
  };
}

export interface TeacherOfferingDto {
  id: number;
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  groupId: number;
  groupCode: string;
  semesterId: number;
  semesterName: string;
}

export interface TeacherJournalStudentDto {
  enrollmentId: number;
  studentId: number;
  studentName: string;
  rk1Score: number;
  rk2Score: number;
  examScore: number | null;
  finalScore: number;
  letterGrade: string;
  attendance: AttendanceSummaryDto;
}

export interface ShopItemDto {
  code: string;
  nameRu: string;
  nameKk: string;
  descRu: string;
  descKk: string;
  priceCrowns: number;
}

export interface PurchaseDto {
  id: number;
  itemCode: string;
  itemName: string;
  priceCrowns: number;
  purchasedAt: string;
}

export interface LeaderboardEntryDto {
  rank: number;
  userId: number;
  fullName: string;
  level: number;
  xp: number;
  crowns: number;
  currentUser: boolean;
}

export interface GameHubSummaryDto {
  profile: { xp: number; level: number; crowns: number; streakDays: number };
  shopItems: ShopItemDto[];
  purchases: PurchaseDto[];
  leaderboard: LeaderboardEntryDto[];
}

export interface DuelResultDto {
  victory: boolean;
  xpAwarded: number;
  crownsAwarded: number;
  profile: { xp: number; level: number; crowns: number; streakDays: number };
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const DEMO_MODE = !API_BASE && window.location.hostname.endsWith('github.io');
const DEMO_SESSION_KEY = 'smartstudent-demo-session';

function getDemoUser(): UserInfo | null {
  const stored = sessionStorage.getItem(DEMO_SESSION_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored) as UserInfo;
  } catch {
    return null;
  }
}

function setDemoUser(user: UserInfo): UserInfo {
  sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(user));
  return user;
}

const DEMO_STATE_KEY = 'smartstudent-demo-state-v1';

interface DemoState {
  profile: { xp: number; level: number; crowns: number; streakDays: number };
  purchases: PurchaseDto[];
  assignments: StudentAssignmentDto[];
  submissions: SubmissionDto[];
}

function getDemoState(): DemoState {
  const raw = sessionStorage.getItem(DEMO_STATE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as DemoState;
    } catch { /* fall through */ }
  }
  const initial: DemoState = {
    profile: { xp: 680, level: 7, crowns: 240, streakDays: 12 },
    purchases: [],
    assignments: [
      {
        id: 1, courseOfferingId: 1, subjectId: 1, subjectCode: 'CS201', subjectName: 'Основы программирования (Python)',
        groupCode: '2ПО-225', semesterId: 1, semesterName: 'Осенний семестр 2026–2027', teacherName: 'Данияр Әбілов',
        title: 'Лабораторная №4: Списки, словари и генераторы',
        description: 'Реализуйте обработку учебного датасета в Python с использованием list/dict comprehensions.',
        dueAt: '2026-12-10T18:00:00Z', maxScore: 100, allowedFormats: 'PY,PDF,ZIP,TXT',
        myStatus: 'NOT_SUBMITTED', latestSubmission: null,
      },
      {
        id: 2, courseOfferingId: 2, subjectId: 2, subjectCode: 'DB204', subjectName: 'Базы данных (SQL)',
        groupCode: '2ПО-225', semesterId: 1, semesterName: 'Осенний семестр 2026–2027', teacherName: 'Данияр Әбілов',
        title: 'Практическая №3: Нормализация и JOIN-запросы',
        description: 'Спроектируйте таблицы в 3НФ и напишите 5 аналитических SELECT-запросов.',
        dueAt: '2026-12-12T18:00:00Z', maxScore: 100, allowedFormats: 'SQL,PDF,TXT',
        myStatus: 'NOT_SUBMITTED', latestSubmission: null,
      },
      {
        id: 3, courseOfferingId: 3, subjectId: 3, subjectCode: 'MATH202', subjectName: 'Высшая математика',
        groupCode: '2ПО-225', semesterId: 1, semesterName: 'Осенний семестр 2026–2027', teacherName: 'Айсұлу Омарова',
        title: 'Расчётная работа: Производные и пределы',
        description: 'Решите 10 задач из методического пособия и прикрепите PDF с решением.',
        dueAt: '2026-12-06T18:00:00Z', maxScore: 100, allowedFormats: 'PDF,DOCX',
        myStatus: 'GRADED',
        latestSubmission: {
          id: 901, assignmentId: 3, studentId: 1, studentName: 'Нұрби Шамшиден', attemptNumber: 1,
          status: 'GRADED', submittedAt: '2026-11-26T14:20:00Z', studentNote: 'Все 10 задач решены',
          originalFileName: 'math_derivatives.pdf', detectedMimeType: 'application/pdf', fileSizeBytes: 245120,
          hasFile: false, score: 92, teacherComment: 'Отличное оформление и точные вычисления.', gradedAt: '2026-11-27T11:00:00Z',
        },
      },
    ],
    submissions: [
      {
        id: 902, assignmentId: 1, studentId: 3, studentName: 'Әлихан Болат', attemptNumber: 1,
        status: 'SUBMITTED', submittedAt: '2026-11-28T16:10:00Z', studentNote: 'Отправил решение лабы №4',
        originalFileName: 'lab4_alikhan.py', detectedMimeType: 'text/plain', fileSizeBytes: 3420,
        hasFile: false, score: null, teacherComment: null, gradedAt: null,
      },
    ],
  };
  sessionStorage.setItem(DEMO_STATE_KEY, JSON.stringify(initial));
  return initial;
}

function saveDemoState(st: DemoState): DemoState {
  sessionStorage.setItem(DEMO_STATE_KEY, JSON.stringify(st));
  return st;
}

const DEMO_SHOP_ITEMS: ShopItemDto[] = [
  { code: 'COFFEE_20', nameRu: 'Кофе кампуса −20%', nameKk: 'Кампус кофесі −20%', descRu: 'Купон в кофейню главного корпуса', descKk: 'Бас ғимарат кофейнясына купон', priceCrowns: 90 },
  { code: 'TIME_SCROLL_24H', nameRu: 'Свиток Времени (+24ч)', nameKk: 'Уақыт шиыршығы (+24с)', descRu: 'Запрос на продление дедлайна ДЗ', descKk: 'Тапсырма мерзімін ұзарту сұранысы', priceCrowns: 150 },
  { code: 'ARQA_CINEMA', nameRu: 'Билет в Арқа Cinema', nameKk: 'Арқа Cinema билеті', descRu: 'Студенческий билет на любой 2D-сеанс', descKk: 'Кез келген 2D сеансқа студенттік билет', priceCrowns: 260 },
  { code: 'GOLD_FRAME', nameRu: 'Золотая рамка профиля', nameKk: 'Профильдің алтын жақтауы', descRu: 'Декоративный статус в рейтинге кампуса', descKk: 'Кампус рейтингіндегі ерекше мәртебе', priceCrowns: 180 },
];

function demoResponse<T>(path: string, options: RequestInit): T {
  const method = (options.method || 'GET').toUpperCase();

  if (path === '/api/auth/me') {
    const user = getDemoUser();
    if (!user) throw new ApiError(401, 'Demo-сессия не активна');
    return user as T;
  }

  if (path === '/api/auth/login') {
    const body = typeof options.body === 'string' ? JSON.parse(options.body) as { email?: string } : {};
    const email = (body.email || '').toLowerCase();
    const isTeacher = email.includes('teacher') || email.includes('omarova');
    const user: UserInfo = isTeacher
      ? { id: 4, email, fullName: 'Данияр Әбілов', role: 'TEACHER', groupCode: null, groupName: null, courseYear: null, studentCardNumber: null }
      : { id: 1, email, fullName: 'Нұрби Шамшиден', role: 'STUDENT', groupCode: '2ПО-225', groupName: 'Программное обеспечение', courseYear: 2, studentCardNumber: 'ARQA-2026-0148' };
    return setDemoUser(user) as T;
  }

  if (path === '/api/auth/logout') {
    sessionStorage.removeItem(DEMO_SESSION_KEY);
    return undefined as T;
  }

  const user = getDemoUser();
  if (!user) throw new ApiError(401, 'Demo-сессия не активна');
  const st = getDemoState();

  const semFall: SemesterDto = { id: 1, code: '2026-2027-S1', name: 'Осенний семестр 2026–2027', startDate: '2026-09-01', endDate: '2026-12-28', current: true };
  const semSpring: SemesterDto = { id: 2, code: '2025-2026-S2', name: 'Весенний семестр 2025–2026', startDate: '2026-01-19', endDate: '2026-05-30', current: false };
  const demoSchedule: ScheduleEntryDto[] = [
    { id: 1, courseOfferingId: 1, subjectId: 1, subjectCode: 'CS201', subjectName: 'Основы программирования (Python)', groupCode: '2ПО-225', teacherName: 'Данияр Әбілов', dayOfWeek: 1, weekType: 'ALL', startTime: '09:00', endTime: '10:20', room: 'B-304', lessonType: 'Лабораторная' },
    { id: 2, courseOfferingId: 3, subjectId: 3, subjectCode: 'MATH202', subjectName: 'Высшая математика', groupCode: '2ПО-225', teacherName: 'Айсұлу Омарова', dayOfWeek: 1, weekType: 'ALL', startTime: '10:40', endTime: '12:00', room: 'A-212', lessonType: 'Лекция' },
    { id: 3, courseOfferingId: 2, subjectId: 2, subjectCode: 'DB204', subjectName: 'Базы данных (SQL)', groupCode: '2ПО-225', teacherName: 'Данияр Әбілов', dayOfWeek: 2, weekType: 'ALL', startTime: '09:00', endTime: '10:20', room: 'B-201', lessonType: 'Практика' },
    { id: 4, courseOfferingId: 1, subjectId: 1, subjectCode: 'CS201', subjectName: 'Основы программирования (Python)', groupCode: '2ПО-225', teacherName: 'Данияр Әбілов', dayOfWeek: 3, weekType: 'ODD', startTime: '10:40', endTime: '12:00', room: 'B-304', lessonType: 'Лекция (нечётн.)' },
    { id: 5, courseOfferingId: 2, subjectId: 2, subjectCode: 'DB204', subjectName: 'Базы данных (SQL)', groupCode: '2ПО-225', teacherName: 'Данияр Әбілов', dayOfWeek: 4, weekType: 'EVEN', startTime: '13:00', endTime: '14:20', room: 'B-201', lessonType: 'Семинар (чётн.)' },
  ];

  if (path === '/api/dashboard') {
    const pending = st.assignments.filter((a) => a.myStatus === 'NOT_SUBMITTED' || a.myStatus === 'OVERDUE').length;
    return {
      user,
      currentSemester: semFall,
      cumulativeGpa: 3.74,
      overallAttendancePercent: 96,
      pendingAssignmentsCount: pending,
      todaySchedule: demoSchedule,
      upcomingAssignments: st.assignments,
      announcements: [
        { id: 1, subjectName: 'Основы программирования (Python)', authorName: 'Данияр Әбілов', title: 'Рубежный контроль РК-2 на следующей неделе', body: 'Просьба сдать все лабораторные работы по Python и SQL до пятницы 18:00.', createdAt: '2026-11-29T10:00:00Z' },
        { id: 2, subjectName: 'Общее', authorName: 'Айсұлу Омарова', title: 'Консультации перед сессией', body: 'Дополнительные Office Hours по высшей математике проходят по средам в 15:00, каб. A-212.', createdAt: '2026-11-28T12:00:00Z' },
      ],
      gameHub: st.profile,
    } as T;
  }

  if (path === '/api/semesters') {
    return [semFall, semSpring] as T;
  }

  if (path.startsWith('/api/schedule')) {
    const u = new URL(path, 'http://demo.local');
    const wk = Number(u.searchParams.get('week') || '0');
    if (wk > 0) {
      const target = wk % 2 === 0 ? 'EVEN' : 'ODD';
      return demoSchedule.filter((s) => s.weekType === 'ALL' || s.weekType === target) as T;
    }
    return demoSchedule as T;
  }

  if (path.startsWith('/api/journal')) {
    const rows: JournalRowDto[] = [
      {
        enrollmentId: 1, courseOfferingId: 1, subjectId: 1, subjectCode: 'CS201', subjectName: 'Основы программирования (Python)',
        credits: 5, semesterCode: semFall.code, semesterName: semFall.name, teacherName: 'Данияр Әбілов',
        rk1Score: 94, rk2Score: 96, examScore: null, finalScore: 95, letterGrade: 'A', gpaPoints: 4.0,
        attendance: { totalLessons: 10, presentCount: 10, lateCount: 0, absentCount: 0, excusedCount: 0, attendancePercent: 100 },
        recentAttendance: [],
      },
      {
        enrollmentId: 2, courseOfferingId: 2, subjectId: 2, subjectCode: 'DB204', subjectName: 'Базы данных (SQL)',
        credits: 5, semesterCode: semFall.code, semesterName: semFall.name, teacherName: 'Данияр Әбілов',
        rk1Score: 90, rk2Score: 92, examScore: null, finalScore: 91, letterGrade: 'A-', gpaPoints: 3.67,
        attendance: { totalLessons: 8, presentCount: 8, lateCount: 0, absentCount: 0, excusedCount: 0, attendancePercent: 100 },
        recentAttendance: [],
      },
      {
        enrollmentId: 3, courseOfferingId: 3, subjectId: 3, subjectCode: 'MATH202', subjectName: 'Высшая математика',
        credits: 4, semesterCode: semFall.code, semesterName: semFall.name, teacherName: 'Айсұлу Омарова',
        rk1Score: 86, rk2Score: 88, examScore: null, finalScore: 87, letterGrade: 'B+', gpaPoints: 3.33,
        attendance: { totalLessons: 9, presentCount: 7, lateCount: 1, absentCount: 1, excusedCount: 0, attendancePercent: 89 },
        recentAttendance: [],
      },
    ];
    return rows as T;
  }

  if (path === '/api/transcript') {
    const tr: TranscriptDto = {
      studentName: user.fullName,
      groupCode: user.groupCode,
      studentCardNumber: user.studentCardNumber,
      totalCredits: 19,
      cumulativeGpa: 3.74,
      semesters: [
        {
          semesterId: 1, semesterCode: semFall.code, semesterName: semFall.name, totalCredits: 14, semesterGpa: 3.69,
          courses: [
            { subjectCode: 'CS201', subjectName: 'Основы программирования (Python)', credits: 5, finalScore: 95, letterGrade: 'A', gpaPoints: 4.0, status: 'ACTIVE' },
            { subjectCode: 'DB204', subjectName: 'Базы данных (SQL)', credits: 5, finalScore: 91, letterGrade: 'A-', gpaPoints: 3.67, status: 'ACTIVE' },
            { subjectCode: 'MATH202', subjectName: 'Высшая математика', credits: 4, finalScore: 87, letterGrade: 'B+', gpaPoints: 3.33, status: 'ACTIVE' },
          ],
        },
        {
          semesterId: 2, semesterCode: semSpring.code, semesterName: semSpring.name, totalCredits: 5, semesterGpa: 4.0,
          courses: [
            { subjectCode: 'CS105', subjectName: 'Алгоритмы и структуры данных', credits: 5, finalScore: 95, letterGrade: 'A', gpaPoints: 4.0, status: 'COMPLETED' },
          ],
        },
      ],
    };
    return tr as T;
  }

  if (path.startsWith('/api/study-plan')) {
    const plan: StudyPlanItemDto[] = [
      { id: 1, semesterId: 2, semesterCode: semSpring.code, semesterName: semSpring.name, subjectId: 4, subjectCode: 'CS105', subjectName: 'Алгоритмы и структуры данных', credits: 5, planType: 'MANDATORY', status: 'COMPLETED' },
      { id: 2, semesterId: 1, semesterCode: semFall.code, semesterName: semFall.name, subjectId: 1, subjectCode: 'CS201', subjectName: 'Основы программирования (Python)', credits: 5, planType: 'MANDATORY', status: 'IN_PROGRESS' },
      { id: 3, semesterId: 1, semesterCode: semFall.code, semesterName: semFall.name, subjectId: 2, subjectCode: 'DB204', subjectName: 'Базы данных (SQL)', credits: 5, planType: 'MANDATORY', status: 'IN_PROGRESS' },
      { id: 4, semesterId: 1, semesterCode: semFall.code, semesterName: semFall.name, subjectId: 3, subjectCode: 'MATH202', subjectName: 'Высшая математика', credits: 4, planType: 'ELECTIVE', status: 'IN_PROGRESS' },
    ];
    return plan as T;
  }

  if (path.startsWith('/api/assignments/') && path.endsWith('/submissions') && method === 'POST') {
    const assignmentId = Number(path.split('/')[3]);
    const target = st.assignments.find((a) => a.id === assignmentId);
    const nextAttempt = (target?.latestSubmission?.attemptNumber || 0) + 1;
    const fd = options.body instanceof FormData ? options.body : null;
    const file = fd?.get('file') as File | null;
    const note = (fd?.get('note') as string | null) || null;
    const newSub: SubmissionDto = {
      id: Date.now(), assignmentId, studentId: user.id, studentName: user.fullName,
      attemptNumber: nextAttempt, status: 'SUBMITTED', submittedAt: new Date().toISOString(),
      studentNote: note, originalFileName: file?.name || null, detectedMimeType: file?.type || null,
      fileSizeBytes: file?.size || null, hasFile: false, score: null, teacherComment: null, gradedAt: null,
    };
    if (target) {
      target.myStatus = 'SUBMITTED';
      target.latestSubmission = newSub;
    }
    st.profile.xp += 40;
    st.profile.crowns += 5;
    if (st.profile.xp >= 1000) { st.profile.xp -= 1000; st.profile.level += 1; }
    saveDemoState(st);
    return newSub as T;
  }

  if (path.startsWith('/api/assignments')) {
    const u = new URL(path, 'http://demo.local');
    const subj = u.searchParams.get('subjectId');
    const status = u.searchParams.get('status');
    return st.assignments.filter((a) => {
      if (subj && String(a.subjectId) !== subj) return false;
      if (status && status !== 'ALL' && a.myStatus !== status) return false;
      return true;
    }) as T;
  }

  const buildGhSummary = (): GameHubSummaryDto => ({
    profile: st.profile,
    shopItems: DEMO_SHOP_ITEMS,
    purchases: st.purchases,
    leaderboard: [
      { rank: 1, userId: 2, fullName: 'Айдана Сәрсен', level: 8, xp: 810, crowns: 190, currentUser: false },
      { rank: 2, userId: 1, fullName: user.fullName, level: st.profile.level, xp: st.profile.xp, crowns: st.profile.crowns, currentUser: true },
      { rank: 3, userId: 3, fullName: 'Әлихан Болат', level: 5, xp: 420, crowns: 85, currentUser: false },
    ],
  });

  if (path === '/api/gamehub/summary') {
    return buildGhSummary() as T;
  }

  if (path === '/api/gamehub/duel/complete' && method === 'POST') {
    const body = typeof options.body === 'string' ? JSON.parse(options.body) as { correctAnswers?: number } : {};
    const correct = Math.min(5, Math.max(0, Number(body.correctAnswers || 0)));
    const victory = correct >= 3;
    const xpAwarded = 20 + correct * 15;
    const crownsAwarded = victory ? 15 : 5;
    st.profile.xp += xpAwarded;
    st.profile.crowns += crownsAwarded;
    while (st.profile.xp >= 1000) { st.profile.xp -= 1000; st.profile.level += 1; }
    saveDemoState(st);
    return { victory, xpAwarded, crownsAwarded, profile: st.profile } as T;
  }

  if (path === '/api/gamehub/shop/buy' && method === 'POST') {
    const body = typeof options.body === 'string' ? JSON.parse(options.body) as { itemCode?: string } : {};
    const item = DEMO_SHOP_ITEMS.find((i) => i.code === body.itemCode);
    if (!item) throw new ApiError(404, 'Товар не найден');
    if (st.profile.crowns < item.priceCrowns) throw new ApiError(400, 'Недостаточно крон для покупки');
    st.profile.crowns -= item.priceCrowns;
    st.purchases.unshift({ id: Date.now(), itemCode: item.code, itemName: item.nameRu, priceCrowns: item.priceCrowns, purchasedAt: new Date().toISOString() });
    saveDemoState(st);
    return buildGhSummary() as T;
  }

  if (path === '/api/teacher/offerings') {
    const offs: TeacherOfferingDto[] = [
      { id: 1, subjectId: 1, subjectCode: 'CS201', subjectName: 'Основы программирования (Python)', groupId: 1, groupCode: '2ПО-225', semesterId: 1, semesterName: semFall.name },
      { id: 2, subjectId: 2, subjectCode: 'DB204', subjectName: 'Базы данных (SQL)', groupId: 1, groupCode: '2ПО-225', semesterId: 1, semesterName: semFall.name },
    ];
    return offs as T;
  }

  if (path.startsWith('/api/teacher/offerings/') && path.endsWith('/journal')) {
    const list: TeacherJournalStudentDto[] = [
      { enrollmentId: 1, studentId: 1, studentName: 'Нұрби Шамшиден', rk1Score: 94, rk2Score: 96, examScore: null, finalScore: 95, letterGrade: 'A', attendance: { totalLessons: 10, presentCount: 10, lateCount: 0, absentCount: 0, excusedCount: 0, attendancePercent: 100 } },
      { enrollmentId: 5, studentId: 3, studentName: 'Әлихан Болат', rk1Score: 64, rk2Score: 68, examScore: null, finalScore: 66, letterGrade: 'C', attendance: { totalLessons: 10, presentCount: 6, lateCount: 2, absentCount: 2, excusedCount: 0, attendancePercent: 80 } },
    ];
    return list as T;
  }

  if (path.startsWith('/api/teacher/submissions/') && path.endsWith('/grade') && method === 'POST') {
    const subId = Number(path.split('/')[4]);
    const sub = st.submissions.find((s) => s.id === subId);
    if (sub) {
      sub.status = 'GRADED';
      sub.score = 95;
      sub.teacherComment = 'Проверено преподавателем';
      sub.gradedAt = new Date().toISOString();
      saveDemoState(st);
      return sub as T;
    }
  }

  if (path.startsWith('/api/teacher/submissions')) {
    return st.submissions as T;
  }

  return [] as T;
}

function readCookie(name: string): string | null {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

async function ensureCsrfToken(): Promise<string> {
  let token = readCookie('XSRF-TOKEN');
  if (token) return token;
  const res = await fetch(`${API_BASE}/api/auth/csrf`, { credentials: 'include' });
  if (res.ok) {
    const data = (await res.json()) as { token?: string };
    token = readCookie('XSRF-TOKEN') || data.token || '';
  }
  return token || '';
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (DEMO_MODE) {
    return Promise.resolve(demoResponse<T>(path, options));
  }

  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers || {});
  const isMutating = !['GET', 'HEAD', 'OPTIONS'].includes(method);

  if (isMutating) {
    const csrf = await ensureCsrfToken();
    if (csrf) headers.set('X-XSRF-TOKEN', csrf);
  }
  if (!(options.body instanceof FormData) && options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      method,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiError(0, 'Сервер SmartStudent API недоступен. Убедитесь, что Spring Boot backend запущен на порту 8080.');
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await res.json().catch(() => null) : null;

  if (!res.ok) {
    const err = payload as ApiErrorPayload | null;
    throw new ApiError(
      res.status,
      err?.message || `Ошибка API (${res.status})`,
      err?.fieldErrors || {}
    );
  }
  return payload as T;
}

export const api = {
  me: () => request<UserInfo>('/api/auth/me'),
  login: (email: string, password: string) =>
    request<UserInfo>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () => request<void>('/api/auth/logout', { method: 'POST' }),

  semesters: () => request<SemesterDto[]>('/api/semesters'),
  dashboard: () => request<DashboardDto>('/api/dashboard'),
  schedule: (semesterId?: number | null, week?: number | null) => {
    const params = new URLSearchParams();
    if (semesterId) params.set('semesterId', String(semesterId));
    if (week) params.set('week', String(week));
    const q = params.toString();
    return request<ScheduleEntryDto[]>(`/api/schedule${q ? `?${q}` : ''}`);
  },
  journal: (semesterId?: number | null) =>
    request<JournalRowDto[]>(`/api/journal${semesterId ? `?semesterId=${semesterId}` : ''}`),
  transcript: () => request<TranscriptDto>('/api/transcript'),
  studyPlan: (semesterId?: number | null) =>
    request<StudyPlanItemDto[]>(`/api/study-plan${semesterId ? `?semesterId=${semesterId}` : ''}`),

  assignments: (subjectId?: number | null, status?: string | null) => {
    const params = new URLSearchParams();
    if (subjectId) params.set('subjectId', String(subjectId));
    if (status && status !== 'ALL') params.set('status', status);
    const q = params.toString();
    return request<StudentAssignmentDto[]>(`/api/assignments${q ? `?${q}` : ''}`);
  },
  submitAssignment: (assignmentId: number, file: File | null, note: string) => {
    const fd = new FormData();
    if (file) fd.append('file', file);
    if (note.trim()) fd.append('note', note.trim());
    return request<SubmissionDto>(`/api/assignments/${assignmentId}/submissions`, {
      method: 'POST',
      body: fd,
    });
  },
  submissionFileUrl: (submissionId: number) => `${API_BASE}/api/submissions/${submissionId}/file`,

  teacherOfferings: () => request<TeacherOfferingDto[]>('/api/teacher/offerings'),
  teacherOfferingJournal: (offeringId: number) =>
    request<TeacherJournalStudentDto[]>(`/api/teacher/offerings/${offeringId}/journal`),
  teacherUpdateGrade: (enrollmentId: number, rk1Score: number, rk2Score: number, examScore: number | null) =>
    request<TeacherJournalStudentDto>(`/api/teacher/enrollments/${enrollmentId}/grade`, {
      method: 'PUT',
      body: JSON.stringify({ rk1Score, rk2Score, examScore }),
    }),
  teacherSubmissions: (offeringId?: number | null) =>
    request<SubmissionDto[]>(`/api/teacher/submissions${offeringId ? `?offeringId=${offeringId}` : ''}`),
  teacherGradeSubmission: (submissionId: number, score: number, teacherComment: string, status: 'GRADED' | 'RETURNED') =>
    request<SubmissionDto>(`/api/teacher/submissions/${submissionId}/grade`, {
      method: 'POST',
      body: JSON.stringify({ score, teacherComment, status }),
    }),

  gameHubSummary: () => request<GameHubSummaryDto>('/api/gamehub/summary'),
  completeDuel: (correctAnswers: number, totalQuestions: number) =>
    request<DuelResultDto>('/api/gamehub/duel/complete', {
      method: 'POST',
      body: JSON.stringify({ correctAnswers, totalQuestions }),
    }),
  buyShopItem: (itemCode: string) =>
    request<GameHubSummaryDto>('/api/gamehub/shop/buy', {
      method: 'POST',
      body: JSON.stringify({ itemCode }),
    }),
};
