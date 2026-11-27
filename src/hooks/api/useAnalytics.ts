'use client';

import { useQuery } from '@tanstack/react-query';
import type { AnalyticsFilters } from '@/lib/analytics/types';
import {
  getAnalyticsFilterOptions,
  getAtRiskStudents,
  getAttendanceReport,
  getChatActivity,
  getClassHealth,
  getEngagementReport,
  getHomeworkReport,
  getParentEngagement,
  getPrincipalAnnouncements,
  getPrincipalDashboard,
  getPrincipalTickets,
  getTimetableSummary,
  getVisitsReport,
} from '@/lib/api/analytics';
import { queryKeys } from '@/lib/query/keys';

export function useAnalyticsFilterOptionsQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.analytics.filters(slug),
    queryFn: () => getAnalyticsFilterOptions(slug),
    enabled: Boolean(slug),
    staleTime: 60_000,
  });
}

export function usePrincipalDashboardQuery(slug: string, filters: AnalyticsFilters) {
  return useQuery({
    queryKey: queryKeys.analytics.dashboard(slug, filters),
    queryFn: () => getPrincipalDashboard(slug, filters),
    enabled: Boolean(slug),
  });
}

export function useHomeworkReportQuery(slug: string, filters: AnalyticsFilters) {
  return useQuery({
    queryKey: queryKeys.analytics.homework(slug, filters),
    queryFn: () => getHomeworkReport(slug, filters),
    enabled: Boolean(slug),
  });
}

export function useAttendanceReportQuery(slug: string, filters: AnalyticsFilters) {
  return useQuery({
    queryKey: queryKeys.analytics.attendance(slug, filters),
    queryFn: () => getAttendanceReport(slug, filters),
    enabled: Boolean(slug),
  });
}

export function useEngagementReportQuery(slug: string, filters: AnalyticsFilters) {
  return useQuery({
    queryKey: queryKeys.analytics.engagement(slug, filters),
    queryFn: () => getEngagementReport(slug, filters),
    enabled: Boolean(slug),
  });
}

export function useVisitsReportQuery(slug: string, filters: AnalyticsFilters) {
  return useQuery({
    queryKey: queryKeys.analytics.visits(slug, filters),
    queryFn: () => getVisitsReport(slug, filters),
    enabled: Boolean(slug),
  });
}

export function useClassHealthQuery(slug: string, filters?: Partial<AnalyticsFilters>) {
  return useQuery({
    queryKey: queryKeys.analytics.classHealth(slug, filters),
    queryFn: async () => (await getClassHealth(slug, filters)).rows,
    enabled: Boolean(slug),
  });
}

export function useAtRiskQuery(
  slug: string,
  filters?: Partial<AnalyticsFilters> & {
    grade?: string;
    classSection?: string;
    reason?: string;
  },
) {
  return useQuery({
    queryKey: queryKeys.analytics.atRisk(slug, filters),
    queryFn: async () => (await getAtRiskStudents(slug, filters)).rows,
    enabled: Boolean(slug),
  });
}

export function useParentEngagementQuery(slug: string, filters: AnalyticsFilters) {
  return useQuery({
    queryKey: queryKeys.analytics.parentEngagement(slug, filters),
    queryFn: () => getParentEngagement(slug, filters),
    enabled: Boolean(slug),
  });
}

export function useTimetableSummaryQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.analytics.timetable(slug),
    queryFn: () => getTimetableSummary(slug),
    enabled: Boolean(slug),
  });
}

export function usePrincipalTicketsQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.analytics.tickets(slug),
    queryFn: () => getPrincipalTickets(slug),
    enabled: Boolean(slug),
  });
}

export function useChatActivityQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.analytics.chatActivity(slug),
    queryFn: () => getChatActivity(slug),
    enabled: Boolean(slug),
  });
}

export function usePrincipalAnnouncementsQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.analytics.announcements(slug),
    queryFn: async () => (await getPrincipalAnnouncements(slug)).announcements,
    enabled: Boolean(slug),
  });
}
