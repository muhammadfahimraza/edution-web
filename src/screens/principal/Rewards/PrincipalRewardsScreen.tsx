'use client';

import { useMemo } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { ReportLayout } from '@/components/analytics/ReportLayout';
import { ChartCard } from '@/components/charts/ChartCard';
import { BarChart } from '@/components/charts/BarChart';
import { Badge } from '@/components/ui/Badge';
import { usePrincipalRedemptionsQuery } from '@/hooks/api/useRewards';
import { ApiError } from '@/lib/api/client';
import { formatRewardDate } from '@/lib/api/rewards';
import { LoadingBlock } from '@/components/ui/Skeleton';

function statusVariant(s: string) {
  if (s === 'delivered') return 'success' as const;
  if (s === 'cancelled') return 'neutral' as const;
  if (s === 'processing' || s === 'shipped') return 'accent' as const;
  return 'warning' as const;
}

export function PrincipalRewardsScreen({ slug }: { slug: string }) {
  const redemptionsQuery = usePrincipalRedemptionsQuery(slug);
  const redemptions = redemptionsQuery.data?.redemptions ?? [];

  const pending = redemptions.filter(r => r.status === 'pending').length;
  const pointsSpent = redemptions.reduce((s, r) => s + r.pointsSpent, 0);

  const popularRewards = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of redemptions) {
      counts.set(r.rewardName, (counts.get(r.rewardName) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([label, value]) => ({ label, value }));
  }, [redemptions]);

  const mostPopular = popularRewards[0]?.label ?? '—';

  return (
    <ReportLayout
      title="Rewards & redemptions"
      subtitle="School catalogue redemptions (read-only summary)"
      kpis={[
        {
          label: 'Redemptions',
          value: redemptionsQuery.isLoading ? '…' : String(redemptions.length),
          trend: 'up',
        },
        {
          label: 'Pending',
          value: redemptionsQuery.isLoading ? '…' : String(pending),
          trend: pending > 0 ? 'neutral' : 'up',
        },
        {
          label: 'Points spent',
          value: redemptionsQuery.isLoading ? '…' : String(pointsSpent),
          trend: 'neutral',
        },
        {
          label: 'Most popular',
          value: mostPopular,
          trend: 'neutral',
        },
      ]}>
      {redemptionsQuery.isError ? (
        <p className="mb-4 text-sm text-[var(--color-error)]">
          {redemptionsQuery.error instanceof ApiError
            ? redemptionsQuery.error.message
            : 'Could not load redemptions.'}
        </p>
      ) : null}

      {popularRewards.length > 0 ? (
        <div className="mb-6 max-w-lg">
          <ChartCard title="Popular rewards" subtitle="Redemption count">
            <BarChart data={popularRewards} />
          </ChartCard>
        </div>
      ) : null}

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        {redemptionsQuery.isLoading ? (
          <LoadingBlock />
        ) : (
          <DataTable
            data={redemptions}
            keyExtractor={row => row.id}
            emptyMessage="No redemptions yet."
            columns={[
              {
                key: 'student',
                header: 'Student',
                render: row => (
                  <div>
                    <p className="font-medium">{row.studentName}</p>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      {row.classSection}
                    </p>
                  </div>
                ),
              },
              { key: 'reward', header: 'Reward', render: row => row.rewardName },
              { key: 'pts', header: 'Points', render: row => row.pointsSpent },
              {
                key: 'when',
                header: 'Ordered',
                render: row => formatRewardDate(row.orderedAt),
              },
              {
                key: 'status',
                header: 'Status',
                render: row => (
                  <Badge label={row.status} variant={statusVariant(row.status)} />
                ),
              },
            ]}
          />
        )}
      </div>
    </ReportLayout>
  );
}
