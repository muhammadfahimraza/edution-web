'use client';

import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { DataTable } from '@/components/admin/DataTable';
import { ReportLayout } from '@/components/analytics/ReportLayout';
import { ChartCard } from '@/components/charts/ChartCard';
import { LineChart } from '@/components/charts/LineChart';
import { BarChart } from '@/components/charts/BarChart';
import { parseAnalyticsFilters } from '@/lib/analytics/queryParams';
import { useParentEngagementQuery } from '@/hooks/api/useAnalytics';
import { LoadingBlock } from '@/components/ui/Skeleton';

export function PrincipalParentEngagementScreen({ slug }: { slug: string }) {
  const searchParams = useSearchParams();
  const filters = useMemo(() => parseAnalyticsFilters(searchParams), [searchParams]);
  const query = useParentEngagementQuery(slug, filters);
  const data = query.data;
  const byClass = data?.byClass ?? [];
  const ticketBars = [{ label: 'Support tickets', value: 0 }];

  return (
    <ReportLayout
      title="Parent engagement"
      subtitle="Family linking and messaging activity"
      slug={slug}
      kpis={
        data?.kpis ?? [
          { label: 'Parents linked', value: '—', trend: 'neutral' },
          { label: 'Parent messages', value: '—', trend: 'neutral' },
        ]
      }
    >
      {query.isPending ? (
        <LoadingBlock />
      ) : query.isError ? (
        <p className="text-sm text-[var(--color-error)]">Could not load parent engagement.</p>
      ) : (
        <>
          <div className="mb-6 grid gap-6 lg:grid-cols-2">
            <ChartCard title="Parent messages" subtitle="Weekly volume">
              <LineChart data={data?.trend ?? []} />
            </ChartCard>
            <ChartCard title="Tickets by category" subtitle="Support tickets raised by parents">
              <BarChart data={ticketBars} />
            </ChartCard>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
            <DataTable
              data={[...byClass].sort((a, b) => a.parentAccountsPct - b.parentAccountsPct)}
              keyExtractor={row => row.classSection}
              emptyMessage="No data."
              columns={[
                {
                  key: 'class',
                  header: 'Class',
                  render: row => <span className="font-medium">{row.classSection}</span>,
                },
                {
                  key: 'pct',
                  header: 'Parent accounts %',
                  render: row => `${row.parentAccountsPct}%`,
                },
                {
                  key: 'messages',
                  header: 'Parent messages',
                  render: row => row.parentMessages,
                },
                {
                  key: 'opens',
                  header: 'Avg weekly opens',
                  render: row => row.avgWeeklyOpens || '—',
                },
              ]}
            />
          </div>
        </>
      )}
    </ReportLayout>
  );
}
