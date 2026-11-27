'use client';

import Link from 'next/link';
import { DataTable } from '@/components/admin/DataTable';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { ChartCard } from '@/components/charts/ChartCard';
import { BarChart } from '@/components/charts/BarChart';
import { useEscalatedTicketsQuery } from '@/hooks/api/useTickets';
import { LoadingBlock } from '@/components/ui/Skeleton';

function priorityVariant(p: 'high' | 'medium' | 'low') {
  if (p === 'high') return 'error' as const;
  if (p === 'medium') return 'warning' as const;
  return 'neutral' as const;
}

function statusVariant(s: string) {
  if (s === 'escalated') return 'error' as const;
  if (s === 'in_progress') return 'accent' as const;
  if (s === 'resolved') return 'success' as const;
  return 'warning' as const;
}

/** F14 — Escalated tickets L2 queue */
export function AdminEscalatedTicketsScreen() {
  const query = useEscalatedTicketsQuery();
  const tickets = query.data?.tickets ?? [];

  const byPriority = (['high', 'medium', 'low'] as const).map(label => ({
    label,
    value: tickets.filter(t => t.priority === label).length,
  }));
  const ageBuckets = [
    { label: '<24h', value: tickets.filter(t => t.ageHours < 24).length },
    { label: '24–48h', value: tickets.filter(t => t.ageHours >= 24 && t.ageHours < 48).length },
    { label: '48h+', value: tickets.filter(t => t.ageHours >= 48).length },
  ];

  return (
    <>
      <AdminPageHeader
        title="Escalated tickets"
        subtitle="L2 support queue — full list"
      />

      {query.isPending ? (
        <LoadingBlock />
      ) : (
        <>
          <div className="mb-6 grid gap-6 lg:grid-cols-2">
            <ChartCard title="By priority">
              <BarChart data={byPriority} />
            </ChartCard>
            <ChartCard title="Ticket age since escalate">
              <BarChart data={ageBuckets} />
            </ChartCard>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
            <DataTable
              data={tickets}
              keyExtractor={row => row.id}
              emptyMessage="No tickets in queue."
              columns={[
                {
                  key: 'school',
                  header: 'School',
                  render: row => <span className="font-medium">{row.schoolName}</span>,
                },
                { key: 'subject', header: 'Subject', render: row => row.subject },
                { key: 'cat', header: 'Category', render: row => row.category },
                {
                  key: 'priority',
                  header: 'Priority',
                  render: row => (
                    <Badge label={row.priority} variant={priorityVariant(row.priority)} />
                  ),
                },
                {
                  key: 'age',
                  header: 'Age',
                  render: row => (
                    <span
                      className={
                        row.ageHours >= 48
                          ? 'font-semibold text-[var(--color-error)]'
                          : ''
                      }>
                      {row.ageHours}h
                    </span>
                  ),
                },
                {
                  key: 'assignee',
                  header: 'Assignee',
                  render: row => row.assignee ?? 'Unassigned',
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: row => (
                    <Badge
                      label={row.status.replace('_', ' ')}
                      variant={statusVariant(row.status)}
                    />
                  ),
                },
                {
                  key: 'actions',
                  header: '',
                  render: row => (
                    <Link
                      href={`/s/${row.schoolSlug}/tickets/${row.id}`}
                      className="text-sm text-[var(--color-primary)] hover:underline">
                      Open
                    </Link>
                  ),
                },
              ]}
            />
          </div>
        </>
      )}
    </>
  );
}
