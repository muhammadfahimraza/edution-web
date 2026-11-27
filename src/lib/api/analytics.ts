import { apiRequest } from './client';
import type { AnalyticsFilters, ChartPoint, KpiMetric, StackedChartPoint } from '@/lib/analytics/types';

function schoolPath(slug: string, suffix: string) {
  return `/schools/${encodeURIComponent(slug)}${suffix}`;
}

function filtersToQuery(filters?: Partial<AnalyticsFilters> & Record<string, string | undefined>) {
  const params = new URLSearchParams();
  if (!filters) return '';
  for (const [key, value] of Object.entries(filters)) {
    if (value == null || value === '' || value === 'all') continue;
    if (key === 'termId' && value === '2026-spring') continue; // ignore legacy mock default
    params.set(key, value);
  }
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export type AnalyticsFilterOptionsDto = {
  terms: { id: string; label: string }[];
  classes: { id: string; label: string }[];
};

export type ClassHealthRowDto = {
  id: string;
  classSection: string;
  homeworkPct: number;
  attendancePct: number;
  engagementPct: number;
  openTickets: number;
  needsAttention: boolean;
};

export type PrincipalDashboardDto = {
  kpis: KpiMetric[];
  enrollmentTrend: ChartPoint[];
  homeworkTrend: ChartPoint[];
  engagementTrend: ChartPoint[];
  attention: ClassHealthRowDto[];
  announcements: Array<{
    id: string;
    title: string;
    body: string;
    publishedAt: string;
    classSection: string;
  }>;
  alerts: Array<{ id: string; severity: string; message: string; href?: string }>;
  upcomingVisit: null;
  range: { from: string; to: string };
};

export type HomeworkReportDto = {
  kpis: KpiMetric[];
  trend: ChartPoint[];
  stacked: StackedChartPoint[];
  rows: Array<{
    id: string;
    classSection: string;
    assigned: number;
    submitted: number;
    graded: number;
    completionPct: number;
  }>;
};

export type AttendanceReportDto = {
  kpis: KpiMetric[];
  dailyTrend: ChartPoint[];
  rows: Array<{
    id: string;
    classSection: string;
    presentPct: number;
    late: number;
    absent: number;
    enrolled: number;
  }>;
};

export type EngagementReportDto = {
  kpis: KpiMetric[];
  trend: ChartPoint[];
  byClass: Array<{
    classSection: string;
    videosWatched: number;
    quizAttempts: number;
    engagementPct: number;
  }>;
};

export type AtRiskRowDto = {
  id: string;
  name: string;
  studentId: string;
  classSection: string;
  grade: string;
  reasons: Array<'homework' | 'attendance' | 'engagement' | string>;
  detail: string;
  severity?: string;
};

export type ParentEngagementDto = {
  kpis: KpiMetric[];
  byClass: Array<{
    classSection: string;
    parentAccountsPct: number;
    avgWeeklyOpens: number;
    unreadMessages: number;
    parentMessages: number;
  }>;
  trend: ChartPoint[];
};

export type TimetableSummaryDto = {
  sections: Array<{
    id: string;
    classSection: string;
    periods: Array<{
      id: string;
      dayOfWeek: number;
      startTime: string;
      endTime: string;
      subject: string;
      room: string | null;
      teacherId?: string | null;
      teacherName: string | null;
    }>;
  }>;
};

export type ChatActivityDto = {
  messagesPerDay: number;
  activeChannels: number;
  flaggedPct: number;
  parentMessages: number;
  pendingFlags: number;
};

export type AnnouncementsDto = {
  announcements: Array<{
    id: string;
    title: string;
    body: string;
    publishedAt: string;
    classSectionId: string | null;
    classSection: string;
    authorName: string | null;
  }>;
};

export type TicketsDto = {
  tickets: Array<Record<string, unknown>>;
  kpis: KpiMetric[];
  byCategory: Array<{ label: string; value: number }>;
};

export type VisitsDto = {
  rows: Array<Record<string, unknown>>;
  visits: Array<Record<string, unknown>>;
  kpis: KpiMetric[];
};

export async function getAnalyticsFilterOptions(slug: string) {
  return apiRequest<AnalyticsFilterOptionsDto>(schoolPath(slug, '/analytics/filters'));
}

export async function getPrincipalDashboard(slug: string, filters?: Partial<AnalyticsFilters>) {
  return apiRequest<PrincipalDashboardDto>(
    schoolPath(slug, `/principal/dashboard${filtersToQuery(filters)}`),
  );
}

export async function getClassHealth(slug: string, filters?: Partial<AnalyticsFilters>) {
  return apiRequest<{ rows: ClassHealthRowDto[] }>(
    schoolPath(slug, `/principal/class-health${filtersToQuery(filters)}`),
  );
}

export async function getAtRiskStudents(
  slug: string,
  filters?: Partial<AnalyticsFilters> & {
    grade?: string;
    classSection?: string;
    reason?: string;
  },
) {
  return apiRequest<{ rows: AtRiskRowDto[] }>(
    schoolPath(slug, `/principal/at-risk${filtersToQuery(filters)}`),
  );
}

export async function getParentEngagement(slug: string, filters?: Partial<AnalyticsFilters>) {
  return apiRequest<ParentEngagementDto>(
    schoolPath(slug, `/principal/parent-engagement${filtersToQuery(filters)}`),
  );
}

export async function getTimetableSummary(slug: string) {
  return apiRequest<TimetableSummaryDto>(schoolPath(slug, '/principal/timetable-summary'));
}

export async function getPrincipalTickets(slug: string) {
  return apiRequest<TicketsDto>(schoolPath(slug, '/principal/tickets'));
}

export async function getChatActivity(slug: string) {
  return apiRequest<ChatActivityDto>(schoolPath(slug, '/principal/chat-activity'));
}

export async function getPrincipalAnnouncements(slug: string) {
  return apiRequest<AnnouncementsDto>(schoolPath(slug, '/principal/announcements'));
}

export async function getHomeworkReport(slug: string, filters?: Partial<AnalyticsFilters>) {
  return apiRequest<HomeworkReportDto>(
    schoolPath(slug, `/reports/homework${filtersToQuery(filters)}`),
  );
}

export async function getEngagementReport(slug: string, filters?: Partial<AnalyticsFilters>) {
  return apiRequest<EngagementReportDto>(
    schoolPath(slug, `/reports/engagement${filtersToQuery(filters)}`),
  );
}

export async function getAttendanceReport(slug: string, filters?: Partial<AnalyticsFilters>) {
  return apiRequest<AttendanceReportDto>(
    schoolPath(slug, `/reports/attendance${filtersToQuery(filters)}`),
  );
}

export async function getVisitsReport(slug: string, filters?: Partial<AnalyticsFilters>) {
  return apiRequest<VisitsDto>(
    schoolPath(slug, `/reports/visits${filtersToQuery(filters)}`),
  );
}

export async function downloadAnalyticsExport(
  slug: string,
  type: 'homework' | 'engagement' | 'attendance' | 'roster' | 'leaderboard' | 'tickets',
  filters?: Partial<AnalyticsFilters>,
): Promise<void> {
  const qs = filtersToQuery({ ...filters, type });
  const path = schoolPath(slug, `/reports/export${qs}`);
  const response = await fetch(`/api/backend${path}`, {
    credentials: 'same-origin',
    headers: { Accept: 'text/csv' },
  });
  if (!response.ok) {
    throw new Error(`Export failed (${response.status})`);
  }
  const text = await response.text();
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${type}-${slug}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Trigger sync rollup rebuild (dev/smoke). */
export async function rebuildAnalytics(slug: string, daysBack = 30) {
  return apiRequest<{ mode: string; schoolDays?: number; classDays?: number }>(
    schoolPath(slug, `/reports/rebuild?sync=1&daysBack=${daysBack}`),
    { method: 'POST', body: {} },
  );
}


// —— School-admin timetable editor ——

export type TimetableSlotInput = {
  classSectionId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  subject: string;
  room?: string | null;
  teacherStaffUserId?: string | null;
};

export function listTimetableTeachers(slug: string) {
  return apiRequest<{ teachers: Array<{ id: string; name: string }> }>(
    schoolPath(slug, '/admin/timetable/teachers'),
  );
}

export function saveTimetableSlot(slug: string, body: TimetableSlotInput) {
  return apiRequest<{ id: string }>(schoolPath(slug, '/admin/timetable/slot'), {
    method: 'PUT',
    body,
  });
}

export function deleteTimetableSlot(slug: string, id: string) {
  return apiRequest<{ ok: boolean }>(
    schoolPath(slug, `/admin/timetable/slot/${encodeURIComponent(id)}`),
    { method: 'DELETE' },
  );
}
