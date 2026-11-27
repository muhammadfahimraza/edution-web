'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createAdminVisit,
  getSmsHealth,
  listAdminVisits,
  listFeatureFlags,
  listFieldStaff,
  listModerationFlags,
  patchAdminStaffUser,
  patchAdminVisit,
  patchFeatureFlags,
  patchModerationFlag,
  searchAdminUsers,
  type CreateAdminVisitInput,
  type FeatureFlagKey,
  type PatchAdminVisitInput,
} from '@/lib/api/admin-ops';
import { queryKeys } from '@/lib/query/keys';

export function useFeatureFlagsQuery() {
  return useQuery({
    queryKey: queryKeys.admin.featureFlags(),
    queryFn: listFeatureFlags,
  });
}

export function usePatchFeatureFlagsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      schoolId: string;
      flags: Partial<Record<FeatureFlagKey, boolean>>;
    }) => patchFeatureFlags(input.schoolId, input.flags),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.featureFlags() });
    },
  });
}

export function useSmsHealthQuery() {
  return useQuery({
    queryKey: queryKeys.admin.smsHealth(),
    queryFn: getSmsHealth,
  });
}

export function useModerationFlagsQuery(status?: string) {
  return useQuery({
    queryKey: queryKeys.admin.moderation(status),
    queryFn: () => listModerationFlags(status),
  });
}

export function usePatchModerationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      id: string;
      status: 'pending' | 'reviewed' | 'action_taken';
    }) => patchModerationFlag(input.id, input.status),
    onSuccess: () => {
      void qc.invalidateQueries({
        queryKey: ['edution', 'admin', 'moderation'],
      });
    },
  });
}

export function useAdminUserSearchQuery(q: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.admin.userSearch(q),
    queryFn: () => searchAdminUsers(q),
    enabled,
  });
}

export function usePatchAdminStaffMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; isActive: boolean }) =>
      patchAdminStaffUser(input.id, { isActive: input.isActive }),
    onSuccess: () => {
      void qc.invalidateQueries({
        queryKey: ['edution', 'admin', 'users'],
      });
    },
  });
}

export function useAdminVisitsQuery(filters?: { from?: string; to?: string }) {
  return useQuery({
    queryKey: queryKeys.admin.visits(filters),
    queryFn: () => listAdminVisits(filters),
  });
}

export function useFieldStaffQuery() {
  return useQuery({
    queryKey: queryKeys.admin.fieldStaff(),
    queryFn: listFieldStaff,
  });
}

export function useCreateAdminVisitMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateAdminVisitInput) => createAdminVisit(body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['edution', 'admin', 'visits'] });
    },
  });
}

export function usePatchAdminVisitMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; patch: PatchAdminVisitInput }) =>
      patchAdminVisit(input.id, input.patch),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['edution', 'admin', 'visits'] });
    },
  });
}
