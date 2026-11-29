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
