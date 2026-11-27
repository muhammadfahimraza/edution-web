'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  awardPrincipalPoints,
  awardTeacherPoints,
  createAdminReward,
  getPrincipalLeaderboards,
  getPrincipalMeritEvents,
  getPrincipalPoints,
  getPrincipalRedemptions,
  listAdminFulfillment,
  listAdminLeaderboards,
  listAdminRewards,
  updateAdminFulfillmentStatus,
  updateAdminReward,
  type AwardPointsInput,
  type CreateRewardInput,
  type FulfillmentStatus,
  type LeaderboardPeriod,
  type PrincipalLeaderboardScope,
  type UpdateRewardInput,
} from '@/lib/api/rewards';
import { queryKeys } from '@/lib/query/keys';

export function useAdminRewardsQuery() {
  return useQuery({
    queryKey: queryKeys.admin.rewards(),
    queryFn: listAdminRewards,
  });
}

export function useCreateAdminRewardMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateRewardInput) => createAdminReward(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.rewards() });
    },
  });
}

export function useUpdateAdminRewardMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; patch: UpdateRewardInput }) =>
      updateAdminReward(input.id, input.patch),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.rewards() });
    },
  });
}

export function useAdminFulfillmentQuery(status?: FulfillmentStatus) {
  return useQuery({
    queryKey: queryKeys.admin.fulfillment(status),
    queryFn: () => listAdminFulfillment(status),
  });
}

export function useUpdateFulfillmentStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; status: FulfillmentStatus }) =>
      updateAdminFulfillmentStatus(input.id, input.status),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'admin', 'fulfillment'],
      });
    },
  });
}

export function useAdminLeaderboardsQuery() {
  return useQuery({
    queryKey: queryKeys.admin.leaderboards(),
    queryFn: listAdminLeaderboards,
  });
}

export function usePrincipalPointsQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.rewards.principal.points(slug),
    queryFn: () => getPrincipalPoints(slug),
    enabled: Boolean(slug),
  });
}

export function usePrincipalMeritEventsQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.rewards.principal.meritEvents(slug),
    queryFn: () => getPrincipalMeritEvents(slug),
    enabled: Boolean(slug),
  });
}

export function usePrincipalRedemptionsQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.rewards.principal.redemptions(slug),
    queryFn: () => getPrincipalRedemptions(slug),
    enabled: Boolean(slug),
  });
}

export function usePrincipalLeaderboardsQuery(
  slug: string,
  filters: {
    scope?: PrincipalLeaderboardScope;
    period?: LeaderboardPeriod;
  } = {},
) {
  return useQuery({
    queryKey: queryKeys.rewards.principal.leaderboards(slug, filters),
    queryFn: () => getPrincipalLeaderboards(slug, filters),
    enabled: Boolean(slug),
  });
}

export function useAwardTeacherPointsMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      studentId: string;
      body: AwardPointsInput;
      idempotencyKey: string;
    }) =>
      awardTeacherPoints(slug, input.studentId, input.body, input.idempotencyKey),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'teacher', slug, 'roster'],
      });
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'rewards', 'principal', slug],
      });
    },
  });
}

export function useAwardPrincipalPointsMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      studentId: string;
      body: AwardPointsInput;
      idempotencyKey: string;
    }) =>
      awardPrincipalPoints(
        slug,
        input.studentId,
        input.body,
        input.idempotencyKey,
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'rewards', 'principal', slug],
      });
    },
  });
}
