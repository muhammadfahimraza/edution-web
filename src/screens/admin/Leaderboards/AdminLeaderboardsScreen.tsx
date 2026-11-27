'use client';

import { useMemo } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { ChartCard } from '@/components/charts/ChartCard';
import { BarChart } from '@/components/charts/BarChart';
import { useAdminLeaderboardsQuery } from '@/hooks/api/useRewards';
import { ApiError } from '@/lib/api/client';
import { LoadingBlock } from '@/components/ui/Skeleton';

/** F13 — Platform leaderboards */
export function AdminLeaderboardsScreen() {
  const leaderboardsQuery = useAdminLeaderboardsQuery();
  const rows = leaderboardsQuery.data?.rankings ?? [];

  const chart = useMemo(
    () =>
      rows.slice(0, 5).map(r => ({
        label: r.schoolName.split(' ').slice(0, 2).join(' '),
        value: r.engagementPct,
      })),
    [rows],
  );

  return (
    <>
      <AdminPageHeader
        title="Platform leaderboards"
        subtitle="School rankings by average student points"
      />

      {leaderboardsQuery.isLoading ? (
        <LoadingBlock />
      ) : leaderboardsQuery.isError ? (
        <p className="text-sm text-[var(--color-error)]">
          {leaderboardsQuery.error instanceof ApiError
            ? leaderboardsQuery.error.message
            : 'Could not load leaderboards.'}
        </p>
      ) : (
        <>
          {chart.length > 0 ? (
            <ChartCard
              title="Top school engagement"
              subtitle="Top 5 by engagement %"
              className="mb-6">
              <BarChart data={chart} valueFormatter={v => `${v}%`} />
            </ChartCard>
          ) : null}

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
            <DataTable
              data={rows}
              keyExtractor={row => String(row.rank)}
              emptyMessage="No rankings."
              columns={[
                {
                  key: 'rank',
                  header: '#',
                  render: row => <span className="font-bold">{row.rank}</span>,
                },
                { key: 'school', header: 'School', render: row => row.schoolName },
                {
                  key: 'avg',
                  header: 'Avg points',
                  render: row => row.avgPoints.toLocaleString(),
                },
                {
                  key: 'active',
                  header: 'Active students',
                  render: row => row.activeStudents.toLocaleString(),
                },
                {
                  key: 'eng',
                  header: 'Engagement',
                  render: row => (
                    <Badge
                      label={`${row.engagementPct}%`}
                      variant={row.engagementPct >= 85 ? 'success' : 'warning'}
                    />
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
