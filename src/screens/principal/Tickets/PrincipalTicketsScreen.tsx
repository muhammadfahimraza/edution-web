'use client';

import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { useState } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { ChartCard } from '@/components/charts/ChartCard';
import { BarChart } from '@/components/charts/BarChart';
import { StatCard } from '@/components/admin/StatCard';
import { useSchoolTicketsQuery } from '@/hooks/api/useTickets';
import { LoadingBlock } from '@/components/ui/Skeleton';

export function PrincipalTicketsScreen() {
  const params = useParams();
  const slug = typeof params.slug === 'string' ? params.slug : '';
  // Same screen is mounted in the school-admin portal; keep the back link in that portal.
  const pathname = usePathname();
  const fromPortal = pathname.includes('/admin/') ? 'admin' : 'principal';
  const [tab, setTab] = useState<'open' | 'all'>('open');
  const ticketsQuery = useSchoolTicketsQuery(slug);
  const tickets = ticketsQuery.data?.tickets ?? [];
  const filtered =
    tab === 'all' ? tickets : tickets.filter(t => t.status !== 'resolved');
  const categoryChart = ticketsQuery.data?.byCategory ?? [];
  const kpis = ticketsQuery.data?.kpis ?? [];

  return (
    <>
      <AdminPageHeader title="Tickets overview" subtitle="Parent and staff support requests" />

      {ticketsQuery.isPending ? (
        <LoadingBlock />
      ) : ticketsQuery.isError ? (
        <p className="text-sm text-[var(--color-error)]">Could not load tickets.</p>
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpis.map(kpi => (
              <StatCard
                key={kpi.label}
                label={kpi.label}
                value={kpi.value}
                trend={kpi.trend}
              />
            ))}
          </div>

          <div className="mb-6 max-w-md">
            <ChartCard title="Tickets by category">
              <BarChart
                data={
                  categoryChart.length > 0
                    ? categoryChart
                    : [{ label: 'No tickets', value: 0 }]
                }
              />
            </ChartCard>
          </div>

          <div className="mb-4 flex gap-2">
            {(['open', 'all'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={
                  tab === t
                    ? 'rounded-full bg-[var(--color-primary)] px-4 py-1.5 text-sm font-semibold text-white'
                    : 'rounded-full border border-[var(--color-border)] bg-white px-4 py-1.5 text-sm font-medium text-[var(--color-text-secondary)]'
                }
              >
                {t === 'open' ? 'Open' : 'All'}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
            <DataTable
              data={filtered}
              keyExtractor={row => row.id}
              emptyMessage="No support tickets yet."
              columns={[
                {
                  key: 'subject',
                  header: 'Subject',
                  render: row => (
                    <Link
                      href={`/s/${slug}/tickets/${row.id}?from=${fromPortal}`}
                      className="font-medium text-[var(--color-primary)] hover:underline">
                      {row.subject}
                    </Link>
                  ),
                },
                { key: 'cat', header: 'Category', render: row => row.category },
                { key: 'req', header: 'Requester', render: row => row.requester },
                { key: 'age', header: 'Age', render: row => `${row.ageDays}d` },
                { key: 'priority', header: 'Priority', render: row => row.priority },
                { key: 'status', header: 'Status', render: row => row.status },
              ]}
            />
          </div>
        </>
      )}
    </>
  );
}
