import { apiRequest } from './client';

function schoolPath(slug: string, suffix: string) {
  return `/schools/${encodeURIComponent(slug)}${suffix}`;
}

export type TeacherClassSectionDto = {
  id: string;
  label: string;
  gradeLabel: string;
  sectionName: string;
};

export type TeacherHomeworkStatus = 'draft' | 'published';

export type TeacherHomeworkListItemDto = {
  id: string;
  title: string;
  subject: string | null;
  instructions: string;
  dueAt: string;
  status: TeacherHomeworkStatus;
  publishedAt: string | null;
  classSectionId: string;
  classLabel: string;
  attachmentCount: number;
  submissionCount: number;
  totalStudents: number;
  createdAt: string;
};

export type TeacherHomeworkCreatedDto = {
  id: string;
  title: string;
  subject: string | null;
  instructions: string;
  dueAt: string;
  status: TeacherHomeworkStatus;
  publishedAt: string | null;
  classSectionId: string;
  classLabel: string;
  attachments: Array<{
    id: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    path: string;
  }>;
  createdAt: string;
};

export type CreateTeacherHomeworkInput = {
  title: string;
  instructions: string;
  classSectionId: string;
  subject?: string;
  dueAt: string;
  publish: boolean;
  files?: File[];
};

export function listTeacherClasses(slug: string) {
  return apiRequest<{ classes: TeacherClassSectionDto[] }>(
    schoolPath(slug, '/teacher/classes'),
  );
}

export function listTeacherHomework(
  slug: string,
  params: { classSectionId?: string } = {},
) {
  const search = new URLSearchParams();
  if (params.classSectionId) {
    search.set('classSectionId', params.classSectionId);
  }
  const qs = search.toString();
  return apiRequest<{ homework: TeacherHomeworkListItemDto[] }>(
    schoolPath(slug, `/teacher/homework${qs ? `?${qs}` : ''}`),
  );
}

export function createTeacherHomework(
  slug: string,
  input: CreateTeacherHomeworkInput,
) {
  const form = new FormData();
  form.append('title', input.title);
  form.append('instructions', input.instructions);
  form.append('classSectionId', input.classSectionId);
  form.append('dueAt', input.dueAt);
  form.append('publish', input.publish ? 'true' : 'false');
  if (input.subject?.trim()) {
    form.append('subject', input.subject.trim());
  }
  for (const file of input.files ?? []) {
    form.append('files', file);
  }
  return apiRequest<TeacherHomeworkCreatedDto>(
    schoolPath(slug, '/teacher/homework'),
    { method: 'POST', body: form },
  );
}
