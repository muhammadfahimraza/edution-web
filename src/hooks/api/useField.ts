'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  awardFieldPoints,
  checkInFieldVisit,
  completeFieldVisit,
  createFieldAssessment,
  getFieldMe,
  getFieldVisit,
  listFieldClassStudents,
  listFieldVisits,
  type AwardFieldPointsInput,
  type CheckInInput,
  type CompleteVisitInput,
  type CreateAssessmentInput,
} from '@/lib/api/field';
import { queryKeys } from '@/lib/query/keys';

function todayYmd() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function useFieldMeQuery() {
  return useQuery({
    queryKey: queryKeys.field.me(),
    queryFn: getFieldMe,
  });
}

export function useFieldVisitsQuery(date?: string) {
  const day = date ?? todayYmd();
  return useQuery({
    queryKey: queryKeys.field.visits(day),
    queryFn: () => listFieldVisits(day),
  });
}

export function useFieldVisitQuery(visitId: string) {
  return useQuery({
    queryKey: queryKeys.field.visit(visitId),
    queryFn: () => getFieldVisit(visitId),
    enabled: Boolean(visitId),
  });
}

export function useFieldClassStudentsQuery(
  visitId: string,
  classSectionId: string,
) {
  return useQuery({
    queryKey: queryKeys.field.students(visitId, classSectionId),
    queryFn: () => listFieldClassStudents(visitId, classSectionId),
    enabled: Boolean(visitId && classSectionId),
  });
}

export function useCheckInFieldVisitMutation(visitId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CheckInInput) => checkInFieldVisit(visitId, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.field.visit(visitId) });
      void qc.invalidateQueries({ queryKey: queryKeys.field.visits() });
    },
  });
}

export function useCreateFieldAssessmentMutation(visitId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateAssessmentInput) =>
      createFieldAssessment(visitId, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.field.visit(visitId) });
    },
  });
}

export function useAwardFieldPointsMutation(visitId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: AwardFieldPointsInput) =>
      awardFieldPoints(visitId, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.field.visit(visitId) });
    },
  });
}

export function useCompleteFieldVisitMutation(visitId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CompleteVisitInput) => completeFieldVisit(visitId, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.field.visit(visitId) });
      void qc.invalidateQueries({ queryKey: queryKeys.field.visits() });
    },
  });
}
