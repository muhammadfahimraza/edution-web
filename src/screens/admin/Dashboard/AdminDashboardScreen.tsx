'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { StatCard } from '@/components/admin/StatCard';
import { DataTable } from '@/components/admin/DataTable';
import { ChartCard } from '@/components/charts/ChartCard';
import { LineChart } from '@/components/charts/LineChart';
import { StackedBarChart } from '@/components/charts/StackedBarChart';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { AnalyticsToolbar } from '@/components/analytics/AnalyticsToolbar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAnalyticsFilters } from '@/hooks/useAnalyticsFilters';
import { parseAnalyticsFilters } from '@/lib/analytics/queryParams';
import { getAdminDashboardKpis } from '@/lib/api/admin-ops';
import { usePlatformAnalytics } from '@/hooks/api/usePlatformAnalytics';
import { useAdminSchoolsQuery } from '@/hooks/api/useAdminSchools';
import { useEscalatedTicketsQuery } from '@/hooks/api/useTickets';
import { queryKeys } from '@/lib/query/keys';
import { StatCardsSkeleton } from '@/components/ui/Skeleton';

function priorityVariant(p: 'high' | 'medium' | 'low') {
  if (p === 'high') return 'error' as const;
  if (p === 'medium') return 'warning' as const;
  return 'neutral' as const;
}

/** F1 — Platform dashboard */
export function AdminDashboardScreen() {
  const searchParams = useSearchParams();
  const filters = useMemo(() => parseAnalyticsFilters(searchParams), [searchParams]);
  const analyticsQuery = usePlatformAnalytics(filters);
  const charts = analyticsQuery.data?.dashboard;
  const kpisQuery = useQuery({
    queryKey: queryKeys.admin.dashboard(),
    queryFn: getAdminDashboardKpis,
  });
  const liveKpis = kpisQuery.data?.kpis;
  const { draft, setDraft, apply, reset, syncDraft } = useAnalyticsFilters();
  // Live schools + L2 queue (previously static sample rows).
  const schoolsQuery = useAdminSchoolsQuery();
  const schoolOptions = (schoolsQuery.data?.schools ?? []).map(s => ({ id: s.id, label: s.name }));
  const ticketsQuery = useEscalatedTicketsQuery();
  const slaRows = (ticketsQuery.data?.tickets ?? [])
    .filter(t => t.status !== 'resolved')
    .slice(0, 6);

  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        subtitle="Platform health at a glance"
        actions={
          <>
            <Link href="/admin/analytics">
              <Button label="Full analytics" size="sm" variant="outline" />
            </Link>
            <Link href="/admin/schools/new">
              <Button label="Add school" size="sm" />
            </Link>
          </>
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
          showTerm={false}
          showClass={false}
          showSchool
          schoolOptions={schoolOptions}
        />
      </div>

      {kpisQuery.isPending ? (
        <StatCardsSkeleton />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {(liveKpis ?? []).slice(0, 8).map(kpi => (
            <StatCard
              key={kpi.label}
              label={kpi.label}
              value={String(kpi.value)}
              change={'change' in kpi ? (kpi as { change?: string }).change : undefined}
              trend={kpi.trend}
            />
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="New schools onboarded" subtitle="Monthly">
          <LineChart data={charts?.schoolsOnboarded ?? []} />
        </ChartCard>
        <ChartCard title="Homework completion" subtitle="Platform average %">
          <LineChart data={charts?.homeworkCompletion ?? []} valueFormatter={v => `${v}%`} />
        </ChartCard>
        <ChartCard title="Ticket volume" subtitle="By priority" className="lg:col-span-2">
          <StackedBarChart
            data={charts?.ticketVolume ?? []}
            series={[
              { key: 'high', label: 'High' },
              { key: 'medium', label: 'Medium' },
              { key: 'low', label: 'Low' },
            ]}
          />
        </ChartCard>
      </div>

      <section className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[var(--color-text)]">Ticket SLA — L2 queue</h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Open & escalated</p>
          </div>
          <Link href="/admin/tickets">
            <Button label="View all" size="sm" variant="outline" />
          </Link>
        </div>
        <div className="mt-4">
          <DataTable
            data={slaRows}
            emptyMessage="No open escalations right now."
            keyExtractor={row => row.id}
            columns={[
              { key: 'school', header: 'School', render: row => row.schoolName },
              { key: 'subject', header: 'Subject', render: row => row.subject },
              {
                key: 'priority',
                header: 'Priority',
                render: row => <Badge label={row.priority} variant={priorityVariant(row.priority)} />,
              },
              { key: 'age', header: 'Age', render: row => `${row.ageHours}h` },
              {
                key: 'status',
                header: 'Status',
                render: row => (
                  <Badge
                    label={row.status.replace('_', ' ')}
                    variant={row.status === 'escalated' ? 'error' : 'warning'}
                  />
                ),
              },
            ]}
          />
        </div>
      </section>
    </>
  );
}
