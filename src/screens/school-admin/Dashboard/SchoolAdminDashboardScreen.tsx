'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { StatCard } from '@/components/admin/StatCard';
import { ChartCard } from '@/components/charts/ChartCard';
import { LineChart } from '@/components/charts/LineChart';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { AnalyticsToolbar } from '@/components/analytics/AnalyticsToolbar';
import { Button } from '@/components/ui/Button';
import { schoolAdminBasePath } from '@/lib/schoolAdmin';
import { useAnalyticsFilters } from '@/hooks/useAnalyticsFilters';
import { useSchoolBrandingQuery } from '@/hooks/api/useSchools';
import {
  useAnalyticsFilterOptionsQuery,
  usePrincipalDashboardQuery,
} from '@/hooks/api/useAnalytics';
import { parseAnalyticsFilters } from '@/lib/analytics/queryParams';
import { DashboardSkeleton } from '@/components/ui/Skeleton';

export type SchoolAdminDashboardScreenProps = {
  slug: string;
};

/** G1 — School admin dashboard */
export function SchoolAdminDashboardScreen({ slug }: SchoolAdminDashboardScreenProps) {
  const base = schoolAdminBasePath(slug);
  const brandingQuery = useSchoolBrandingQuery(slug);
  const displayName = brandingQuery.data?.displayName ?? slug;
  const searchParams = useSearchParams();
  const filters = useMemo(() => parseAnalyticsFilters(searchParams), [searchParams]);
  const { draft, setDraft, apply, reset, syncDraft } = useAnalyticsFilters();
  const filterOptions = useAnalyticsFilterOptionsQuery(slug);
  const dashboardQuery = usePrincipalDashboardQuery(slug, filters);
  const analytics = dashboardQuery.data;

  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        subtitle={`${displayName} — overview`}
        actions={
          <Link href={`${base}/reports/export`}>
            <Button label="Export reports" size="sm" variant="outline" />
          </Link>
        }
      />

      <div className="mb-6">
        <AnalyticsToolbar
          draft={draft}
          onChange={setDraft}
          onApply={apply}
          onReset={() => {
            reset();
            syncDraft();
          }}
          termOptions={filterOptions.data?.terms}
          classOptions={filterOptions.data?.classes}
        />
      </div>

      {dashboardQuery.isPending ? (
        <DashboardSkeleton />
      ) : dashboardQuery.isError || !analytics ? (
        <p className="text-sm text-[var(--color-error)]">Could not load dashboard.</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {analytics.kpis.map(kpi => (
              <StatCard
                key={kpi.label}
                label={kpi.label}
                value={kpi.value}
                change={kpi.change}
                trend={kpi.trend}
              />
            ))}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <ChartCard title="Enrollment" subtitle="Active students">
              <LineChart data={analytics.enrollmentTrend} />
            </ChartCard>
            <ChartCard title="Homework completion" subtitle="Weekly average %">
              <LineChart data={analytics.homeworkTrend} valueFormatter={v => `${v}%`} />
            </ChartCard>
            <ChartCard title="Engagement" subtitle="Activity signals">
              <LineChart data={analytics.engagementTrend} />
            </ChartCard>
          </div>
        </>
      )}

      <section className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold text-[var(--color-text)]">Reports</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              ['homework', 'Homework'],
              ['engagement', 'Engagement'],
              ['attendance', 'Attendance'],
              ['leaderboards', 'Leaderboards'],
              ['visits', 'Visits'],
              ['chat', 'Chat audit'],
              ['export', 'Export'],
            ] as const
          ).map(([segment, label]) => (
            <Link key={segment} href={`${base}/reports/${segment}`}>
              <Button label={label} size="sm" variant="outline" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
