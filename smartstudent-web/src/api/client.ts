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

function demoResponse<T>(path: string, options: RequestInit): T {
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
      ? {
          id: 4,
          email,
          fullName: 'Данияр Әбілов',
          role: 'TEACHER',
          groupCode: null,
          groupName: null,
          courseYear: null,
          studentCardNumber: null,
        }
      : {
          id: 1,
          email,
          fullName: 'Нұрби Шамшиден',
          role: 'STUDENT',
          groupCode: '2ПО-225',
          groupName: 'Программное обеспечение',
          courseYear: 2,
          studentCardNumber: 'ARQA-2026-0148',
        };
    return setDemoUser(user) as T;
  }

  if (path === '/api/auth/logout') {
    sessionStorage.removeItem(DEMO_SESSION_KEY);
    return undefined as T;
  }

  const user = getDemoUser();
  if (!user) throw new ApiError(401, 'Demo-сессия не активна');

  if (path === '/api/dashboard') {
    const semester: SemesterDto = {
      id: 1,
      code: '2026-A',
      name: 'Осенний семестр 2026',
      startDate: '2026-09-01',
      endDate: '2026-12-31',
      current: true,
    };
    const schedule: ScheduleEntryDto[] = [
      { id: 1, courseOfferingId: 1, subjectId: 1, subjectCode: 'CS101', subjectName: 'Алгоритмы и структуры данных', groupCode: '2ПО-225', teacherName: 'Данияр Әбілов', dayOfWeek: 1, weekType: 'ALL', startTime: '09:00', endTime: '10:30', room: 'A-204', lessonType: 'Лекция' },
      { id: 2, courseOfferingId: 2, subjectId: 2, subjectCode: 'DB201', subjectName: 'Базы данных', groupCode: '2ПО-225', teacherName: 'Айсұлу Омарова', dayOfWeek: 2, weekType: 'ALL', startTime: '11:00', endTime: '12:30', room: 'B-112', lessonType: 'Практика' },
    ];
    const assignment: StudentAssignmentDto = {
      id: 1,
      courseOfferingId: 1,
      subjectId: 1,
      subjectCode: 'CS101',
      subjectName: 'Алгоритмы и структуры данных',
      groupCode: '2ПО-225',
      semesterId: 1,
      semesterName: semester.name,
      teacherName: 'Данияр Әбілов',
      title: 'Реализация двоичного дерева',
      description: 'Реализуйте основные операции с двоичным деревом поиска.',
      dueAt: '2026-12-10T18:00:00',
      maxScore: 100,
      allowedFormats: 'zip,java',
      myStatus: 'NOT_SUBMITTED',
      latestSubmission: null,
    };
    return {
      user,
      currentSemester: semester,
      cumulativeGpa: 3.68,
      overallAttendancePercent: 94,
      pendingAssignmentsCount: 2,
      todaySchedule: schedule,
      upcomingAssignments: [assignment],
      announcements: [
        { id: 1, subjectName: 'CS101', authorName: 'Данияр Әбілов', title: 'Консультация перенесена', body: 'Консультация состоится в аудитории A-204.', createdAt: '2026-11-29T10:00:00' },
      ],
      gameHub: { xp: 680, level: 7, crowns: 240, streakDays: 5 },
    } as T;
  }

  if (path === '/api/semesters') {
    return [{ id: 1, code: '2026-A', name: 'Осенний семестр 2026', startDate: '2026-09-01', endDate: '2026-12-31', current: true }] as T;
  }

  if (path.startsWith('/api/schedule')) {
    return [
      { id: 1, courseOfferingId: 1, subjectId: 1, subjectCode: 'CS101', subjectName: 'Алгоритмы и структуры данных', groupCode: '2ПО-225', teacherName: 'Данияр Әбілов', dayOfWeek: 1, weekType: 'ALL', startTime: '09:00', endTime: '10:30', room: 'A-204', lessonType: 'Лекция' },
      { id: 2, courseOfferingId: 2, subjectId: 2, subjectCode: 'DB201', subjectName: 'Базы данных', groupCode: '2ПО-225', teacherName: 'Айсұлу Омарова', dayOfWeek: 2, weekType: 'ALL', startTime: '11:00', endTime: '12:30', room: 'B-112', lessonType: 'Практика' },
      { id: 3, courseOfferingId: 3, subjectId: 3, subjectCode: 'SEC301', subjectName: 'Информационная безопасность', groupCode: '2ПО-225', teacherName: 'Нұрлан Қасымов', dayOfWeek: 4, weekType: 'EVEN', startTime: '13:00', endTime: '14:30', room: 'C-301', lessonType: 'Семинар' },
    ] as T;
  }

  if (path.startsWith('/api/assignments')) {
    return [{
      id: 1,
      courseOfferingId: 1,
      subjectId: 1,
      subjectCode: 'CS101',
      subjectName: 'Алгоритмы и структуры данных',
      groupCode: '2ПО-225',
      semesterId: 1,
      semesterName: 'Осенний семестр 2026',
      teacherName: 'Данияр Әбілов',
      title: 'Реализация двоичного дерева',
      description: 'Реализуйте основные операции с двоичным деревом поиска.',
      dueAt: '2026-12-10T18:00:00',
      maxScore: 100,
      allowedFormats: 'zip,java',
      myStatus: 'NOT_SUBMITTED',
      latestSubmission: null,
    }] as T;
  }

  if (path === '/api/gamehub/summary') {
    return {
      profile: { xp: 680, level: 7, crowns: 240, streakDays: 5 },
      shopItems: [
        { code: 'streak_boost', nameRu: 'Ускоритель серии', nameKk: 'Серия үдеткіш', descRu: 'Добавляет бонус к серии.', descKk: 'Серияға бонусты қосады.', priceCrowns: 120 },
        { code: 'avatar_frame', nameRu: 'Рамка профиля', nameKk: 'Профиль рамкасы', descRu: 'Эксклюзивная рамка аватара.', descKk: 'Эксклюзивті аватар рамкасы.', priceCrowns: 180 },
      ],
      purchases: [],
      leaderboard: [
        { rank: 1, userId: 2, fullName: 'Айдана Сәрсен', level: 9, xp: 910, crowns: 320, currentUser: false },
        { rank: 2, userId: 1, fullName: 'Нұрби Шамшиден', level: 7, xp: 680, crowns: 240, currentUser: true },
      ],
    } as T;
  }

  if (path === '/api/gamehub/duel/complete') {
    return { victory: true, xpAwarded: 80, crownsAwarded: 20, profile: { xp: 760, level: 8, crowns: 260, streakDays: 6 } } as T;
  }

  if (path === '/api/journal') {
    return [] as T;
  }

  if (path === '/api/transcript') {
    return { studentName: user.fullName, groupCode: user.groupCode, studentCardNumber: user.studentCardNumber, totalCredits: 30, cumulativeGpa: 3.68, semesters: [] } as T;
  }

  if (path.startsWith('/api/study-plan')) {
    return [] as T;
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
