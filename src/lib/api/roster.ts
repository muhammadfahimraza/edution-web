import { apiRequest } from './client';

function schoolPath(slug: string, suffix: string) {
  return `/schools/${encodeURIComponent(slug)}${suffix}`;
}

// —— Classes ——

export type ClassSectionDto = {
  id: string;
  name: string;
  sectionName: string;
  studentCount: number;
  homeroomTeacher: string | null;
  homeroomStaffUserId: string | null;
};

export type ClassGradeDto = {
  gradeLabel: string;
  sections: ClassSectionDto[];
};

export type CreateClassInput = {
  grade: string;
  section: string;
  homeroomStaffUserId?: string | null;
};

export type UpdateClassInput = {
  grade?: string;
  section?: string;
  homeroomStaffUserId?: string | null;
};

export function listClasses(slug: string) {
  return apiRequest<{ grades: ClassGradeDto[] }>(schoolPath(slug, '/classes'));
}

export function createClass(slug: string, input: CreateClassInput) {
  return apiRequest<{ section: ClassSectionDto & { gradeLabel: string } }>(
    schoolPath(slug, '/classes'),
    { method: 'POST', body: input },
  );
}

export function updateClass(slug: string, sectionId: string, input: UpdateClassInput) {
  return apiRequest<{ section: ClassSectionDto & { gradeLabel: string } }>(
    schoolPath(slug, `/classes/${sectionId}`),
    { method: 'PATCH', body: input },
  );
}

export function deleteClass(slug: string, sectionId: string) {
  return apiRequest<{ ok: boolean; deletedId: string }>(
    schoolPath(slug, `/classes/${sectionId}`),
    { method: 'DELETE' },
  );
}

// —— Students ——

export type StudentRosterDto = {
  id: string;
  studentId: string;
  name: string;
  classSection: string | null;
  parentPhone: string | null;
  parentPhoneDisplay?: string | null;
  status: 'active' | 'inactive';
};

export type ListStudentsParams = {
  q?: string;
  classSection?: string;
  status?: 'active' | 'inactive';
  page?: number;
  pageSize?: number;
};

export type CreateStudentInput = {
  studentCode: string;
  displayName: string;
  grade: string;
  section: string;
  parentPhone: string;
  dateOfBirth?: string | null;
  status?: 'active' | 'inactive';
};

export type UpdateStudentInput = {
  displayName?: string;
  grade?: string;
  section?: string;
  parentPhone?: string;
  dateOfBirth?: string | null;
  status?: 'active' | 'inactive';
};

export function listStudents(slug: string, params: ListStudentsParams = {}) {
  const search = new URLSearchParams();
  if (params.q) search.set('q', params.q);
  if (params.classSection) search.set('classSection', params.classSection);
  if (params.status) search.set('status', params.status);
  if (params.page != null) search.set('page', String(params.page));
  if (params.pageSize != null) search.set('pageSize', String(params.pageSize));
  const qs = search.toString();
  return apiRequest<{
    students: StudentRosterDto[];
    total: number;
    page: number;
    pageSize: number;
  }>(schoolPath(slug, `/students${qs ? `?${qs}` : ''}`));
}

export function createStudent(slug: string, input: CreateStudentInput) {
  return apiRequest<{ student: StudentRosterDto }>(schoolPath(slug, '/students'), {
    method: 'POST',
    body: input,
  });
}

export function updateStudent(
  slug: string,
  studentId: string,
  input: UpdateStudentInput,
) {
  return apiRequest<{ student: StudentRosterDto }>(
    schoolPath(slug, `/students/${studentId}`),
    { method: 'PATCH', body: input },
  );
}

// —— Teachers ——

export type TeacherDto = {
  id: string;
  name: string;
  email: string;
  subjects: string[];
  classes: string[];
  classSectionIds?: string[];
  status: 'active' | 'invited';
  isActive: boolean;
};

export type InviteTeacherInput = {
  email: string;
  displayName: string;
  subjects?: string[];
  classSectionIds?: string[];
};

export type UpdateTeacherInput = {
  displayName?: string;
  subjects?: string[];
  classSectionIds?: string[];
  isActive?: boolean;
};

export function listTeachers(slug: string, params: { q?: string } = {}) {
  const search = new URLSearchParams();
  if (params.q) search.set('q', params.q);
  const qs = search.toString();
  return apiRequest<{ teachers: TeacherDto[] }>(
    schoolPath(slug, `/teachers${qs ? `?${qs}` : ''}`),
  );
}

export function inviteTeacher(slug: string, input: InviteTeacherInput) {
  return apiRequest<{ teacher: TeacherDto; temporaryPassword: string }>(
    schoolPath(slug, '/teachers/invite'),
    { method: 'POST', body: input },
  );
}

export function updateTeacher(
  slug: string,
  teacherId: string,
  input: UpdateTeacherInput,
) {
  return apiRequest<{ teacher: TeacherDto }>(
    schoolPath(slug, `/teachers/${teacherId}`),
    { method: 'PATCH', body: input },
  );
}

export function reinviteTeacher(slug: string, teacherId: string) {
  return apiRequest<{ teacher: TeacherDto; temporaryPassword: string }>(
    schoolPath(slug, `/teachers/${teacherId}/reinvite`),
    { method: 'POST' },
  );
}

// —— CSV import ——

export type ImportJobSummaryDto = {
  id: string;
  status: string;
  filename: string | null;
  totalRows: number;
  successCount: number;
  warningCount?: number;
  errorCount: number;
  createdAt: string;
  completedAt: string | null;
};

export type ImportStudentsResult = {
  job: ImportJobSummaryDto;
  errors: Array<{
    rowNumber: number;
    field: string;
    value: string;
    message: string;
  }>;
};

export type ImportErrorDto = {
  id: string;
  jobId: string;
  importBatch: string;
  filename: string | null;
  rowNumber: number;
  field: string;
  value: string;
  message: string;
  createdAt: string;
};

export function importStudents(
  slug: string,
  input: { rows: Record<string, string>[]; filename?: string },
) {
  return apiRequest<ImportStudentsResult>(schoolPath(slug, '/import/students'), {
    method: 'POST',
    body: input,
  });
}

export function listImportErrors(slug: string, params: { jobId?: string } = {}) {
  const search = new URLSearchParams();
  if (params.jobId) search.set('jobId', params.jobId);
  const qs = search.toString();
  return apiRequest<{ errors: ImportErrorDto[] }>(
    schoolPath(slug, `/import/errors${qs ? `?${qs}` : ''}`),
  );
}

// —— Parent phone exceptions ——

export type ParentExceptionDto = {
  id: string;
  studentId: string | null;
  studentCode: string;
  studentName: string;
  classSectionLabel: string | null;
  attemptedPhone: string;
  reason: string;
  status: 'pending' | 'resolved';
  resolvedPhone: string | null;
  resolvedAt: string | null;
  createdAt: string;
};

export function listParentExceptions(
  slug: string,
  params: { status?: 'pending' | 'resolved' } = {},
) {
  const search = new URLSearchParams();
  if (params.status) search.set('status', params.status);
  const qs = search.toString();
  return apiRequest<{ exceptions: ParentExceptionDto[] }>(
    schoolPath(slug, `/parent-exceptions${qs ? `?${qs}` : ''}`),
  );
}

export function resolveParentException(
  slug: string,
  exceptionId: string,
  input: { phone: string },
) {
  return apiRequest<{ exception: ParentExceptionDto }>(
    schoolPath(slug, `/parent-exceptions/${exceptionId}/resolve`),
    { method: 'POST', body: input },
  );
}
