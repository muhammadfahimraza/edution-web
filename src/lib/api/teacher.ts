import { apiRequest } from './client';
import {
  createTeacherHomework,
  listTeacherClasses,
  listTeacherHomework,
  type CreateTeacherHomeworkInput,
  type TeacherClassSectionDto,
  type TeacherHomeworkCreatedDto,
  type TeacherHomeworkListItemDto,
  type TeacherHomeworkStatus,
} from './teacher-homework';

export type {
  CreateTeacherHomeworkInput,
  TeacherClassSectionDto,
  TeacherHomeworkCreatedDto,
  TeacherHomeworkListItemDto,
  TeacherHomeworkStatus,
};

export {
  createTeacherHomework,
  listTeacherClasses,
  listTeacherHomework,
};

function schoolPath(slug: string, suffix: string) {
  return `/schools/${encodeURIComponent(slug)}${suffix}`;
}

export type TeacherMeDto = {
  id: string;
  email: string;
  displayName: string;
  role: string;
  subjects: string[];
  classes: Array<{ id: string; label: string }>;
  classSections: string[];
  homeroomSection: string | null;
  homeroomSectionId: string | null;
};

export type TeacherTodayClassDto = {
  id: string;
  time: string;
  startTime: string;
  endTime: string;
  classSectionId: string;
  classSection: string;
  subject: string;
  room: string;
  isNow: boolean;
};

export type TeacherDashboardDto = {
  me: TeacherMeDto;
  todayClasses: TeacherTodayClassDto[];
  pendingSubmissions: number;
};

export type TeacherSubmissionListItemDto = {
  id: string;
  homeworkId: string;
  homeworkTitle: string;
  studentId: string;
  studentName: string;
  studentCode: string;
  classSection: string;
  submittedAt: string;
  submittedAtIso: string;
  status: 'pending' | 'graded';
  grade: string | null;
  feedback: string | null;
  preview: string;
  note: string;
};

export type TeacherRosterStudentDto = {
  id: string;
  studentId: string;
  studentCode: string;
  name: string;
  displayName: string;
  classSection: string;
  parentPhone: string;
};

export type TeacherAnnouncementDto = {
  id: string;
  title: string;
  body: string;
  classSectionId: string | null;
  classSection: string;
  publishedAt: string;
  sentAt: string;
};

export type TeacherTimetableGridPeriod = {
  period: number;
  startTime: string;
  endTime: string;
  slots: Partial<
    Record<
      'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri',
      { subject: string; teacher: string; room: string }
    >
  >;
};

export type TeacherTimetableDto = {
  periods: Array<{
    id: string;
    dayOfWeek: number;
    dayKey: string;
    startTime: string;
    endTime: string;
    subject: string;
    room: string | null;
    classSectionId: string;
    classLabel: string;
    teacherName: string | null;
  }>;
  grid: TeacherTimetableGridPeriod[];
};

export function getTeacherMe(slug: string) {
  return apiRequest<TeacherMeDto>(schoolPath(slug, '/teacher/me'));
}

export function getTeacherDashboard(slug: string) {
  return apiRequest<TeacherDashboardDto>(
    schoolPath(slug, '/teacher/dashboard'),
  );
}

export function listTeacherSubmissions(
  slug: string,
  params: { homeworkId?: string; status?: 'pending' | 'submitted' | 'graded' } = {},
) {
  const search = new URLSearchParams();
  if (params.homeworkId) search.set('homeworkId', params.homeworkId);
  if (params.status) search.set('status', params.status);
  const qs = search.toString();
  return apiRequest<{ submissions: TeacherSubmissionListItemDto[] }>(
    schoolPath(slug, `/teacher/submissions${qs ? `?${qs}` : ''}`),
  );
}

export function gradeTeacherSubmission(
  slug: string,
  submissionId: string,
  input: { grade: string; feedback?: string },
) {
  return apiRequest<{
    id: string;
    status: 'graded';
    grade: string | null;
    feedback: string | null;
    gradedAt: string | null;
  }>(schoolPath(slug, `/teacher/submissions/${encodeURIComponent(submissionId)}/grade`), {
    method: 'POST',
    body: input,
  });
}

export function getTeacherRoster(slug: string, classSectionId?: string) {
  const search = new URLSearchParams();
  if (classSectionId) search.set('classSectionId', classSectionId);
  const qs = search.toString();
  return apiRequest<{
    classSectionId: string | null;
    classLabel: string | null;
    students: TeacherRosterStudentDto[];
  }>(schoolPath(slug, `/teacher/roster${qs ? `?${qs}` : ''}`));
}

export function listTeacherAnnouncements(slug: string) {
  return apiRequest<{ announcements: TeacherAnnouncementDto[] }>(
    schoolPath(slug, '/teacher/announcements'),
  );
}

export function createTeacherAnnouncement(
  slug: string,
  input: { title: string; body: string; classSectionId?: string | null },
) {
  return apiRequest<TeacherAnnouncementDto>(
    schoolPath(slug, '/teacher/announcements'),
    { method: 'POST', body: input },
  );
}

export function getTeacherTimetable(slug: string) {
  return apiRequest<TeacherTimetableDto>(
    schoolPath(slug, '/teacher/timetable'),
  );
}

export function updateTeacherHomework(
  slug: string,
  homeworkId: string,
  input: {
    title?: string;
    instructions?: string;
    subject?: string | null;
    dueAt?: string;
    classSectionId?: string;
    publish?: boolean;
  },
) {
  return apiRequest<TeacherHomeworkListItemDto>(
    schoolPath(slug, `/teacher/homework/${encodeURIComponent(homeworkId)}`),
    { method: 'PATCH', body: input },
  );
}

export function deleteTeacherHomework(slug: string, homeworkId: string) {
  return apiRequest<{ ok: true }>(
    schoolPath(slug, `/teacher/homework/${encodeURIComponent(homeworkId)}`),
    { method: 'DELETE' },
  );
}
