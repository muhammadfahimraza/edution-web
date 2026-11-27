import { apiRequest } from './client';

// —— Feature flags ——

export type FeatureFlagKey =
  | 'rewards_catalog'
  | 'parent_chat'
  | 'video_library'
  | 'platform_leaderboard'
  | 'sms_notifications';

export const featureFlagLabels: Record<FeatureFlagKey, string> = {
  rewards_catalog: 'Rewards catalog',
  parent_chat: 'Parent chat',
  video_library: 'Video library',
  platform_leaderboard: 'Platform leaderboard',
  sms_notifications: 'SMS notifications',
};

export const FEATURE_FLAG_KEYS = Object.keys(
  featureFlagLabels,
) as FeatureFlagKey[];

/** Backend camelCase → UI snake_case */
const FLAG_API_TO_UI: Record<string, FeatureFlagKey> = {
  rewardsCatalog: 'rewards_catalog',
  rewards_catalog: 'rewards_catalog',
  parentChat: 'parent_chat',
  parent_chat: 'parent_chat',
  videoLibrary: 'video_library',
  video_library: 'video_library',
  platformLeaderboard: 'platform_leaderboard',
  platform_leaderboard: 'platform_leaderboard',
  smsNotifications: 'sms_notifications',
  sms_notifications: 'sms_notifications',
};

/** PATCH body uses snake_case to match /admin/feature-flags */
const FLAG_UI_TO_API: Record<FeatureFlagKey, string> = {
  rewards_catalog: 'rewards_catalog',
  parent_chat: 'parent_chat',
  video_library: 'video_library',
  platform_leaderboard: 'platform_leaderboard',
  sms_notifications: 'sms_notifications',
};

export type SchoolFeatureFlagsDto = {
  schoolId: string;
  schoolName: string;
  flags: Record<FeatureFlagKey, boolean>;
};

function normalizeFlags(
  raw: Record<string, boolean> | undefined,
): Record<FeatureFlagKey, boolean> {
  const out: Record<FeatureFlagKey, boolean> = {
    rewards_catalog: true,
    parent_chat: true,
    video_library: true,
    platform_leaderboard: true,
    sms_notifications: true,
  };
  if (!raw) return out;
  for (const [k, v] of Object.entries(raw)) {
    const ui = FLAG_API_TO_UI[k];
    if (ui) out[ui] = Boolean(v);
  }
  return out;
}

function normalizeSchoolFlags(row: {
  schoolId: string;
  schoolName: string;
  flags?: Record<string, boolean>;
}): SchoolFeatureFlagsDto {
  return {
    schoolId: row.schoolId,
    schoolName: row.schoolName,
    flags: normalizeFlags(row.flags),
  };
}

export function listFeatureFlags() {
  return apiRequest<{
    schools: Array<{
      schoolId: string;
      schoolName: string;
      flags: Record<string, boolean>;
    }>;
  }>('/admin/feature-flags').then(res => ({
    schools: (res.schools ?? []).map(normalizeSchoolFlags),
  }));
}

export function patchFeatureFlags(
  schoolId: string,
  flags: Partial<Record<FeatureFlagKey, boolean>>,
) {
  const apiFlags: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(flags)) {
    if (v === undefined) continue;
    apiFlags[FLAG_UI_TO_API[k as FeatureFlagKey] ?? k] = v;
  }
  return apiRequest<SchoolFeatureFlagsDto>('/admin/feature-flags', {
    method: 'PATCH',
    body: { schoolId, flags: apiFlags },
  }).then(row =>
    normalizeSchoolFlags({
      schoolId: row.schoolId,
      schoolName: row.schoolName,
      flags: row.flags as unknown as Record<string, boolean>,
    }),
  );
}

// —— SMS health ——

export type SmsProviderStatus = 'healthy' | 'degraded' | 'down';

export type SmsHealthProviderDto = {
  provider: string;
  status: SmsProviderStatus;
  successRatePct: number;
  avgLatencyMs: number;
  sent24h: number;
  failed24h: number;
  lastIncident: string | null;
};

export type SmsDeliveryBySchoolDto = {
  schoolName: string;
  sent: number;
  failed: number;
  rate: number;
};

export type SmsHealthDto = {
  providers: SmsHealthProviderDto[];
  bySchool: SmsDeliveryBySchoolDto[];
  successRateSeries?: Array<{ label: string; value: number }>;
};

export function getSmsHealth() {
  return apiRequest<{
    providers?: SmsHealthProviderDto[];
    bySchool?: SmsDeliveryBySchoolDto[];
    successTrend?: Array<{ label: string; value: number }>;
    successRateSeries?: Array<{ label: string; value: number }>;
    summary?: { sent24h: number; failed24h: number; successRatePct: number };
  }>('/admin/sms-health').then(res => ({
    providers: res.providers ?? [],
    bySchool: res.bySchool ?? [],
    successRateSeries: res.successRateSeries ?? res.successTrend ?? [],
  }));
}

// —— Moderation ——

export type ModerationStatus = 'pending' | 'reviewed' | 'action_taken' | 'dismissed';

export type ModerationFlagDto = {
  id: string;
  schoolName: string;
  channelName: string;
  senderName: string;
  senderRole: 'student' | 'teacher' | 'parent' | string;
  excerpt: string;
  reason: string;
  flaggedAt: string;
  status: ModerationStatus;
};

export function listModerationFlags(status?: string) {
  const qs = status ? `?status=${encodeURIComponent(status)}` : '';
  return apiRequest<{ flags: ModerationFlagDto[] }>(`/admin/moderation${qs}`);
}

export function patchModerationFlag(
  id: string,
  status: 'pending' | 'reviewed' | 'action_taken' | 'dismissed',
) {
  const apiStatus =
    status === 'pending' ? 'reviewed' : status === 'dismissed' ? 'reviewed' : status;
  return apiRequest<ModerationFlagDto>(
    `/admin/moderation/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: { status: apiStatus },
    },
  );
}

// —— User search ——

export type AdminUserRole =
  | 'student'
  | 'parent'
  | 'teacher'
  | 'principal'
  | 'school_admin'
  | 'platform_admin'
  | 'field'
  | string;

export type AdminUserDto = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: AdminUserRole;
  schoolName: string | null;
  schoolSlug: string | null;
  lastActive: string;
  status: 'active' | 'suspended';
  /** Present when the row is a staff_users record patchable via /admin/users/staff/:id */
  staffId?: string | null;
  isStaff?: boolean;
  kind?: string;
};

export function searchAdminUsers(q: string) {
  const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
  return apiRequest<{
    users: Array<
      Partial<AdminUserDto> & {
        id: string;
        kind?: string;
        phone?: string | null;
        email?: string | null;
      }
    >;
  }>(`/admin/users/search${qs}`).then(res => ({
    users: (res.users ?? []).map(u => ({
      id: u.id,
      name: u.name ?? '',
      email: u.email ?? '',
      phone: u.phone ?? '',
      role: u.role ?? 'student',
      schoolName: u.schoolName ?? null,
      schoolSlug: u.schoolSlug ?? null,
      lastActive: u.lastActive ?? '',
      status: u.status === 'suspended' ? ('suspended' as const) : ('active' as const),
      kind: u.kind,
      isStaff: u.kind === 'staff' || u.isStaff,
      staffId: u.kind === 'staff' ? u.id : u.staffId ?? null,
    })),
  }));
}

export function patchAdminStaffUser(id: string, body: { isActive: boolean }) {
  return apiRequest<{ id: string; isActive: boolean }>(
    `/admin/users/staff/${encodeURIComponent(id)}`,
    { method: 'PATCH', body },
  );
}

// —— Visits (platform admin) ——

export type AdminVisitStatus = 'scheduled' | 'completed' | 'cancelled';

export type AdminVisitDto = {
  id: string;
  schoolId: string;
  schoolName: string;
  schoolSlug?: string | null;
  date: string;
  time: string;
  purpose: string;
  assignee: string;
  assigneeId: string;
  status: AdminVisitStatus;
};

export type FieldStaffDto = {
  id: string;
  name: string;
  email: string;
  region?: string | null;
  displayName?: string | null;
  schoolId?: string;
  schoolName?: string;
};

export type CreateAdminVisitInput = {
  schoolId: string;
  assignedStaffId: string;
  /** ISO datetime or YYYY-MM-DDTHH:mm — converted to date+time for the API */
  scheduledAt?: string;
  date?: string;
  time?: string;
  purpose: string;
  address?: string;
  contactName?: string;
  classSectionIds?: string[];
};

export type PatchAdminVisitInput = {
  status?: AdminVisitStatus | 'checked_in' | 'in_progress';
  purpose?: string;
  scheduledAt?: string;
  date?: string;
  time?: string;
  assignedStaffId?: string;
};

function splitScheduledAt(scheduledAt: string): { date: string; time: string } {
  const [datePart, timePart = '09:00'] = scheduledAt.split('T');
  return {
    date: datePart,
    time: timePart.slice(0, 5),
  };
}

function normalizeAdminVisit(raw: Record<string, unknown>): AdminVisitDto {
  const rawStatus = String(raw.status ?? 'scheduled');
  const status: AdminVisitStatus =
    rawStatus === 'completed'
      ? 'completed'
      : rawStatus === 'cancelled'
        ? 'cancelled'
        : 'scheduled';
  return {
    id: String(raw.id),
    schoolId: String(raw.schoolId ?? ''),
    schoolName: String(raw.schoolName ?? ''),
    schoolSlug: (raw.schoolSlug as string | null | undefined) ?? null,
    date: String(raw.date ?? ''),
    time: String(raw.time ?? ''),
    purpose: String(raw.purpose ?? ''),
    assignee: String(raw.assignee ?? ''),
    assigneeId: String(raw.assignedStaffId ?? raw.assigneeId ?? ''),
    status,
  };
}

export function listAdminVisits(params?: { from?: string; to?: string }) {
  const sp = new URLSearchParams();
  if (params?.from) sp.set('from', params.from);
  if (params?.to) sp.set('to', params.to);
  const qs = sp.toString() ? `?${sp.toString()}` : '';
  return apiRequest<{ visits: Array<Record<string, unknown>> }>(
    `/admin/visits${qs}`,
  ).then(res => ({
    visits: (res.visits ?? []).map(normalizeAdminVisit),
  }));
}

export function createAdminVisit(body: CreateAdminVisitInput) {
  const fromIso = body.scheduledAt
    ? splitScheduledAt(body.scheduledAt)
    : { date: body.date!, time: body.time! };
  return apiRequest<Record<string, unknown>>('/admin/visits', {
    method: 'POST',
    body: {
      schoolId: body.schoolId,
      assignedStaffId: body.assignedStaffId,
      date: fromIso.date,
      time: fromIso.time,
      purpose: body.purpose,
      address: body.address,
      contactName: body.contactName,
      classSectionIds: body.classSectionIds,
    },
  }).then(normalizeAdminVisit);
}

export function patchAdminVisit(id: string, body: PatchAdminVisitInput) {
  const payload: Record<string, unknown> = { ...body };
  if (body.scheduledAt && !body.date) {
    const split = splitScheduledAt(body.scheduledAt);
    payload.date = split.date;
    payload.time = split.time;
    delete payload.scheduledAt;
  }
  return apiRequest<Record<string, unknown>>(
    `/admin/visits/${encodeURIComponent(id)}`,
    { method: 'PATCH', body: payload },
  ).then(normalizeAdminVisit);
}

export function listFieldStaff() {
  return apiRequest<{
    staff: Array<FieldStaffDto & { displayName?: string | null }>;
  }>('/admin/field-staff').then(res => ({
    staff: (res.staff ?? []).map(s => ({
      ...s,
      name: s.name || s.displayName || s.email,
    })),
  }));
}

// —— Dashboard KPIs ——

export type AdminDashboardKpisDto = {
  kpis: Array<{
    label: string;
    value: string | number;
    trend?: 'up' | 'down' | 'neutral';
  }>;
};

export function getAdminDashboardKpis() {
  return apiRequest<AdminDashboardKpisDto>('/admin/dashboard/kpis');
}

// —— App config (admin + public) ——

export type AppConfigDto = {
  minIosVersion: string | null;
  minAndroidVersion: string | null;
  forceUpdateMessage: string | null;
  maintenanceMode: boolean;
  maintenanceMessage: string | null;
  updatedAt?: string;
};

export type LegalDocumentDto = {
  slug: string;
  title: string;
  updatedAt: string;
  /** Markdown body when CMS-backed */
  bodyMd?: string;
  sections?: Array<{ title: string; body: string }>;
};

export function getPublicAppConfig() {
  return apiRequest<AppConfigDto>('/config/app', { skipAuth: true });
}

export function getPublicLegalDocument(slug: string) {
  return apiRequest<LegalDocumentDto>(
    `/config/legal/${encodeURIComponent(slug)}`,
    { skipAuth: true },
  );
}

export function getAdminAppConfig() {
  return apiRequest<AppConfigDto>('/admin/config/app');
}

export function patchAdminAppConfig(body: Partial<AppConfigDto>) {
  return apiRequest<AppConfigDto>('/admin/config/app', {
    method: 'PATCH',
    body,
  });
}


// —— Platform analytics (live) ——

export type PlatformChartPoint = { label: string; value: number };
export type PlatformKpi = {
  label: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
};
export type PlatformAnalyticsDto = {
  range: { from: string; to: string; days: number };
  dashboard: {
    schoolsOnboarded: PlatformChartPoint[];
    homeworkCompletion: PlatformChartPoint[];
    ticketVolume: Array<{ label: string; high: number; medium: number; low: number }>;
  };
  overview: { kpis: PlatformKpi[]; chart: PlatformChartPoint[] };
  schools: {
    kpis: PlatformKpi[];
    bar: PlatformChartPoint[];
    donut: Array<{ name: string; value: number }>;
  };
  learning: {
    kpis: PlatformKpi[];
    line: PlatformChartPoint[];
    stacked: Array<{ label: string; submitted: number; missing: number }>;
  };
  support: { kpis: PlatformKpi[]; line: PlatformChartPoint[] };
  comms: {
    kpis: PlatformKpi[];
    line: PlatformChartPoint[];
    table: Array<{ schoolName: string; sent: number; read: number; rate: string }>;
  };
};

export function getPlatformAnalytics(params: { days: number; schoolId?: string }) {
  const q = new URLSearchParams({ days: String(params.days) });
  if (params.schoolId && params.schoolId !== 'all') q.set('schoolId', params.schoolId);
  return apiRequest<PlatformAnalyticsDto>(`/admin/analytics/platform?${q.toString()}`);
}


// —— Teacher directory (platform-wide) ——

export type AdminTeacherDto = {
  id: string;
  name: string;
  email: string;
  subjects: string[];
  isActive: boolean;
  joinedAt: string;
  schoolId: string;
  schoolName: string;
  schoolSlug: string;
  classes: string[];
};

export function listAdminTeachers() {
  return apiRequest<{ teachers: AdminTeacherDto[] }>('/admin/teachers');
}
