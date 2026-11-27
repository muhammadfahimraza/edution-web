import { apiRequest } from './client';
import type { IconName } from '@/lib/icons';
import { ICON_NAMES } from '@/lib/icons';

function schoolPath(slug: string, suffix: string) {
  return `/schools/${encodeURIComponent(slug)}${suffix}`;
}

export type RewardCategory = 'physical' | 'digital' | 'experience';

export type FulfillmentStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type RewardSkuDto = {
  id: string;
  name: string;
  title: string;
  description: string;
  category: RewardCategory;
  pointsCost: number;
  stock: number;
  stockLabel?: string;
  active: boolean;
  icon: string;
  iconKey: string;
  inStock?: boolean;
};

export type CreateRewardInput = {
  name: string;
  description?: string;
  category?: RewardCategory;
  pointsCost: number;
  stock: number;
  active?: boolean;
  iconKey?: string;
};

export type UpdateRewardInput = Partial<CreateRewardInput>;

export type FulfillmentOrderDto = {
  id: string;
  studentName: string;
  schoolName: string;
  rewardName: string;
  pointsSpent: number;
  status: FulfillmentStatus;
  orderedAt: string;
  classSection?: string;
};

export type PlatformSchoolRankingDto = {
  rank: number;
  schoolName: string;
  avgPoints: number;
  activeStudents: number;
  engagementPct: number;
};

export type PrincipalLeaderboardScope = 'class' | 'grade' | 'school';

export type LeaderboardPeriod = 'week' | 'month' | 'all';

export type LeaderboardEntryDto = {
  rank: number;
  studentId: string;
  displayName: string;
  name: string;
  points: number;
  isYou?: boolean;
  className: string;
  classSection: string;
  schoolName: string;
  change: number;
};

export type LeaderboardResponse = {
  scope: PrincipalLeaderboardScope | 'platform';
  period: string;
  entries: LeaderboardEntryDto[];
};

export type PointsRankingDto = {
  rank: number;
  name: string;
  classSection: string;
  points: number;
  change: number;
};

export type MeritEventDto = {
  id: string;
  date: string;
  studentName: string;
  classSection: string;
  source: string;
  points: number;
  note: string;
};

export type SchoolRedemptionDto = {
  id: string;
  studentName: string;
  classSection: string;
  rewardName: string;
  pointsSpent: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  orderedAt: string;
};

export type AwardPointsResult = {
  balance: number;
  lifetimeEarned: number;
  entry: {
    id: string;
    delta: number;
    reason: string;
    title: string;
    createdAt: string;
  };
  replayed: boolean;
};

export type AwardPointsInput = {
  points: number;
  note?: string;
  title?: string;
  idempotencyKey?: string;
};

const ICON_SET = new Set<string>(ICON_NAMES);

export function coerceRewardIcon(iconKey: string): IconName {
  if (ICON_SET.has(iconKey)) return iconKey as IconName;
  if (iconKey === 'award') return 'medal';
  return 'gift';
}

export function listAdminRewards() {
  return apiRequest<{ rewards: RewardSkuDto[] }>('/admin/rewards');
}

export function createAdminReward(input: CreateRewardInput) {
  return apiRequest<RewardSkuDto>('/admin/rewards', {
    method: 'POST',
    body: input,
  });
}

export function updateAdminReward(id: string, patch: UpdateRewardInput) {
  return apiRequest<RewardSkuDto>(`/admin/rewards/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: patch,
  });
}

export function listAdminFulfillment(status?: FulfillmentStatus) {
  const qs = status ? `?status=${encodeURIComponent(status)}` : '';
  return apiRequest<{ orders: FulfillmentOrderDto[] }>(
    `/admin/fulfillment${qs}`,
  );
}

export function updateAdminFulfillmentStatus(
  id: string,
  status: FulfillmentStatus,
) {
  return apiRequest<FulfillmentOrderDto>(
    `/admin/fulfillment/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: { status },
    },
  );
}

export function listAdminLeaderboards() {
  return apiRequest<{ rankings: PlatformSchoolRankingDto[] }>(
    '/admin/leaderboards',
  );
}

export function getPrincipalPoints(slug: string) {
  return apiRequest<{ rankings: PointsRankingDto[] }>(
    schoolPath(slug, '/principal/points'),
  );
}

export function getPrincipalMeritEvents(slug: string) {
  return apiRequest<{ events: MeritEventDto[] }>(
    schoolPath(slug, '/principal/merit-events'),
  );
}

export function getPrincipalRedemptions(slug: string) {
  return apiRequest<{ redemptions: SchoolRedemptionDto[] }>(
    schoolPath(slug, '/principal/rewards/redemptions'),
  );
}

export function getPrincipalLeaderboards(
  slug: string,
  params: {
    scope?: PrincipalLeaderboardScope;
    period?: LeaderboardPeriod;
  } = {},
) {
  const search = new URLSearchParams();
  if (params.scope) search.set('scope', params.scope);
  if (params.period) search.set('period', params.period);
  const qs = search.toString();
  return apiRequest<LeaderboardResponse>(
    schoolPath(slug, `/principal/leaderboards${qs ? `?${qs}` : ''}`),
  );
}

export function awardTeacherPoints(
  slug: string,
  studentId: string,
  input: AwardPointsInput,
  idempotencyKey?: string,
) {
  const key = idempotencyKey ?? input.idempotencyKey;
  return apiRequest<AwardPointsResult>(
    schoolPath(
      slug,
      `/teacher/students/${encodeURIComponent(studentId)}/points`,
    ),
    {
      method: 'POST',
      body: input,
      headers: key ? { 'Idempotency-Key': key } : undefined,
    },
  );
}

export function awardPrincipalPoints(
  slug: string,
  studentId: string,
  input: AwardPointsInput,
  idempotencyKey?: string,
) {
  const key = idempotencyKey ?? input.idempotencyKey;
  return apiRequest<AwardPointsResult>(
    schoolPath(
      slug,
      `/principal/students/${encodeURIComponent(studentId)}/points`,
    ),
    {
      method: 'POST',
      body: input,
      headers: key ? { 'Idempotency-Key': key } : undefined,
    },
  );
}

export function formatRewardDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function meritSourceLabel(source: string): string {
  if (source.includes('principal')) return 'Principal';
  if (source.includes('field')) return 'Field visit';
  if (source.includes('teacher')) return 'Teacher';
  return source.replace(/_/g, ' ');
}
