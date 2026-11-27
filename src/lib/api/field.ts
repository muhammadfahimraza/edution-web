import { apiRequest } from './client';

// —— Assessment constants (shared by field UI) ——

export const assessmentTopics = [
  'Classroom engagement',
  'Homework culture',
  'Digital literacy',
  'Science lab participation',
  'Rewards program adoption',
] as const;

export const rubricLevels = [
  { score: 1, label: 'Needs improvement' },
  { score: 2, label: 'Developing' },
  { score: 3, label: 'Satisfactory' },
  { score: 4, label: 'Strong' },
  { score: 5, label: 'Exemplary' },
] as const;

export const defaultPointsAward = 10;

// —— DTOs ——

export type FieldVisitStatus =
  | 'scheduled'
  | 'checked_in'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type FieldAssessorMeDto = {
  id: string;
  name: string;
  email: string;
  region?: string | null;
};

export type FieldVisitDto = {
  id: string;
  schoolId: string;
  schoolName: string;
  schoolSlug: string;
  scheduledAt: string;
  scheduledTime: string;
  address: string | null;
  contactName: string | null;
  purpose: string;
  status: FieldVisitStatus;
  classCount: number;
};

export type FieldVisitClassDto = {
  id: string;
  label: string;
  grade: string;
  section: string;
  studentCount: number;
  assessed: boolean;
};

export type FieldVisitDetailDto = FieldVisitDto & {
  classes: FieldVisitClassDto[];
  notes?: string | null;
};

export type FieldClassStudentDto = {
  id: string;
  name: string;
};

export type FieldAssessmentDto = {
  id: string;
  visitId: string;
  classSectionId: string;
  topic: string;
  rubricScore: number;
  notes?: string | null;
  spotlightStudentId?: string | null;
};

export type CheckInInput = {
  gpsConfirmed: boolean;
  contactMet: boolean;
  lat?: number;
  lng?: number;
};

export type CreateAssessmentInput = {
  classSectionId: string;
  topic: string;
  rubricScore: number;
  notes?: string;
  spotlightStudentId?: string;
};

export type AwardFieldPointsInput = {
  assessmentId?: string;
  classSectionId: string;
  studentId: string;
  points: number;
  topic?: string;
  note?: string;
};

export type CompleteVisitInput = {
  notes: string;
  photoPaths?: string[];
};

// —— API ——

export function getFieldMe() {
  return apiRequest<FieldAssessorMeDto>('/field/me');
}

export function listFieldVisits(date?: string) {
  const qs = date ? `?date=${encodeURIComponent(date)}` : '';
  return apiRequest<{ visits: FieldVisitDto[] }>(`/field/visits${qs}`);
}

export function getFieldVisit(visitId: string) {
  return apiRequest<FieldVisitDetailDto>(
    `/field/visits/${encodeURIComponent(visitId)}`,
  );
}

export function checkInFieldVisit(visitId: string, body: CheckInInput) {
  return apiRequest<FieldVisitDetailDto>(
    `/field/visits/${encodeURIComponent(visitId)}/check-in`,
    { method: 'POST', body },
  );
}

export function listFieldClassStudents(visitId: string, classSectionId: string) {
  return apiRequest<{ students: FieldClassStudentDto[] }>(
    `/field/visits/${encodeURIComponent(visitId)}/classes/${encodeURIComponent(classSectionId)}/students`,
  );
}

export function createFieldAssessment(
  visitId: string,
  body: CreateAssessmentInput,
) {
  return apiRequest<FieldAssessmentDto>(
    `/field/visits/${encodeURIComponent(visitId)}/assessments`,
    { method: 'POST', body },
  );
}

export function awardFieldPoints(visitId: string, body: AwardFieldPointsInput) {
  return apiRequest<{ ok: boolean; points: number }>(
    `/field/visits/${encodeURIComponent(visitId)}/points`,
    { method: 'POST', body },
  );
}

export function completeFieldVisit(visitId: string, body: CompleteVisitInput) {
  return apiRequest<FieldVisitDetailDto>(
    `/field/visits/${encodeURIComponent(visitId)}/complete`,
    { method: 'PATCH', body },
  );
}
