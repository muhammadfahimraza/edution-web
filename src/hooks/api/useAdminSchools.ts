'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  checkAdminSlug,
  createAdminSchool,
  inviteAdminSchoolContact,
  listAdminSchools,
  updateAdminSchoolBilling,
  type CreateSchoolInput,
} from '@/lib/api/admin-schools';
import { queryKeys } from '@/lib/query/keys';

export function useAdminSchoolsQuery() {
  return useQuery({
    queryKey: queryKeys.admin.schools(),
    queryFn: listAdminSchools,
  });
}

export function useSlugAvailabilityQuery(slug: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.admin.slugAvailable(slug),
    queryFn: () => checkAdminSlug(slug),
    enabled: enabled && slug.length >= 2,
    staleTime: 10_000,
  });
}

export function useCreateSchoolMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateSchoolInput & { idempotencyKey?: string }) => {
      const { idempotencyKey, ...body } = input;
      return createAdminSchool(body, idempotencyKey);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.schools() });
    },
  });
}

export function useUpdateSchoolBillingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      schoolId: string;
      seatLimit?: number;
      pricePerSeatPkr?: number;
      billingActive?: boolean;
    }) => {
      const { schoolId, ...body } = input;
      return updateAdminSchoolBilling(schoolId, body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.schools() });
    },
  });
}

export function useInviteSchoolContactMutation() {
  return useMutation({
    mutationFn: (schoolId: string) => inviteAdminSchoolContact(schoolId),
  });
}
