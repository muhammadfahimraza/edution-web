import { useQuery } from '@tanstack/react-query';
import { getPlatformAnalytics } from '@/lib/api/admin-ops';
import type { AnalyticsFilters } from '@/lib/analytics/types';

const PRESET_DAYS: Record<string, number> = { '7d': 7, '30d': 30, '90d': 90, term: 90 };

export function usePlatformAnalytics(filters: AnalyticsFilters) {
  const days = PRESET_DAYS[filters.preset] ?? 30;
  const schoolId = filters.schoolId && filters.schoolId !== 'all' ? filters.schoolId : undefined;
  return useQuery({
    queryKey: ['admin', 'platform-analytics', days, schoolId ?? 'all'],
    queryFn: () => getPlatformAnalytics({ days, schoolId }),
    staleTime: 60_000,
  });
}
