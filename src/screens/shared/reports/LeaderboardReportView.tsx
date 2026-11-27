'use client';

import { useMemo } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { ReportLayout } from '@/components/analytics/ReportLayout';
import { usePrincipalLeaderboardsQuery } from '@/hooks/api/useRewards';
import { ApiError } from '@/lib/api/client';
import { LoadingBlock } from '@/components/ui/Skeleton';

export function LeaderboardReportView({ slug }: { slug: string }) {
  const leaderboardsQuery = usePrincipalLeaderboardsQuery(slug, {
    scope: 'school',
    period: 'all',
  });
  const rows = leaderboardsQuery.data?.entries ?? [];
  const period = leaderboardsQuery.data?.period ?? 'all';

  const classCount = useMemo(() => {
    const set = new Set(
      rows.map(r => r.classSection || r.className).filter(Boolean),
    );
    return set.size;
  }, [rows]);

  return (
    <ReportLayout
      title="Leaderboards"
      subtitle={`Student rankings · ${period}`}
      kpis={[
        {
          label: 'Students ranked',
          value: leaderboardsQuery.isLoading ? '…' : String(rows.length),
          trend: 'neutral',
        },
        {
          label: 'Top score',
          value: leaderboardsQuery.isLoading
            ? '…'
            : String(rows[0]?.points ?? 0),
          trend: 'up',
        },
        { label: 'Period', value: period, trend: 'neutral' },
        {
          label: 'Classes',
          value: leaderboardsQuery.isLoading ? '…' : String(classCount),
          trend: 'neutral',
        },
      ]}>
      {leaderboardsQuery.isError ? (
        <p className="mb-4 text-sm text-[var(--color-error)]">
          {leaderboardsQuery.error instanceof ApiError
            ? leaderboardsQuery.error.message
            : 'Could not load leaderboards.'}
        </p>
      ) : null}

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        {leaderboardsQuery.isLoading ? (
          <LoadingBlock />
        ) : (
          <DataTable
            data={rows}
            keyExtractor={row => String(row.studentId)}
            emptyMessage="No rankings yet."
            columns={[
              { key: 'rank', header: '#', render: row => row.rank },
              {
                key: 'name',
                header: 'Student',
                render: row => row.name || row.displayName,
              },
              {
                key: 'class',
                header: 'Class',
                render: row => row.classSection || row.className,
              },
              { key: 'points', header: 'Points', render: row => row.points },
              {
                key: 'change',
                header: 'Change',
                render: row => (
                  <span className={row.change >= 0 ? 'text-green-600' : 'text-red-600'}>
                    {row.change >= 0 ? '+' : ''}
                    {row.change}
                  </span>
                ),
              },
            ]}
          />
        )}
      </div>
    </ReportLayout>
  );
}
