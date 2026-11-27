'use client';

import { useMemo, useState } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { ReportLayout } from '@/components/analytics/ReportLayout';
import { Badge } from '@/components/ui/Badge';
import {
  usePrincipalLeaderboardsQuery,
  usePrincipalMeritEventsQuery,
} from '@/hooks/api/useRewards';
import { ApiError } from '@/lib/api/client';
import {
  formatRewardDate,
  meritSourceLabel,
  type PrincipalLeaderboardScope,
} from '@/lib/api/rewards';
import { cn } from '@/lib/utils';
import { LoadingBlock } from '@/components/ui/Skeleton';

const SCOPES: { id: PrincipalLeaderboardScope; label: string }[] = [
  { id: 'class', label: 'Class' },
  { id: 'grade', label: 'Grade' },
  { id: 'school', label: 'School' },
];

export function PrincipalPointsScreen({ slug }: { slug: string }) {
  const [scope, setScope] = useState<PrincipalLeaderboardScope>('class');
  const leaderboardsQuery = usePrincipalLeaderboardsQuery(slug, { scope });
  const meritQuery = usePrincipalMeritEventsQuery(slug);

  const leaderboard = leaderboardsQuery.data?.entries ?? [];
  const meritEvents = meritQuery.data?.events ?? [];

  const totalPoints = useMemo(
    () => meritEvents.reduce((s, e) => s + e.points, 0),
    [meritEvents],
  );

  const avgPerStudent = useMemo(() => {
    if (leaderboard.length === 0) return 0;
    return Math.round(
      leaderboard.reduce((s, e) => s + e.points, 0) / leaderboard.length,
    );
  }, [leaderboard]);

  const topStudent = leaderboard[0];

  const isLoading = leaderboardsQuery.isLoading || meritQuery.isLoading;
  const error = leaderboardsQuery.error ?? meritQuery.error;

  return (
    <ReportLayout
      title="Points & merit"
      subtitle="School-wide points, awards, and rankings"
      kpis={[
        {
          label: 'Points issued (recent)',
          value: isLoading ? '…' : String(totalPoints),
          trend: 'up',
        },
        {
          label: 'Merit events',
          value: isLoading ? '…' : String(meritEvents.length),
          trend: 'neutral',
        },
        {
          label: 'Avg per student',
          value: isLoading ? '…' : String(avgPerStudent),
          change: `${leaderboard.length} ranked`,
          trend: 'up',
        },
        {
          label: 'Top student',
          value: topStudent ? `${topStudent.points} pts` : '—',
          change: topStudent
            ? `${topStudent.name} · ${topStudent.classSection}`
            : undefined,
          trend: 'up',
        },
      ]}>
      <div className="mb-6 flex gap-2">
        {SCOPES.map(s => (
          <button
            key={s.id}
            type="button"
            onClick={() => setScope(s.id)}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
              scope === s.id
                ? 'bg-[var(--color-primary)] text-white'
                : 'border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)]',
            )}>
            {s.label}
          </button>
        ))}
      </div>

      {error ? (
        <p className="mb-6 text-sm text-[var(--color-error)]">
          {error instanceof ApiError ? error.message : 'Could not load points data.'}
        </p>
      ) : null}

      <div className="mb-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        {leaderboardsQuery.isLoading ? (
          <LoadingBlock />
        ) : (
          <DataTable
            data={leaderboard}
            keyExtractor={row => `${row.rank}-${row.studentId}`}
            emptyMessage="No rankings."
            columns={[
              { key: 'rank', header: '#', render: row => row.rank },
              {
                key: 'name',
                header: scope === 'grade' ? 'Grade' : 'Student',
                render: row => <span className="font-medium">{row.name}</span>,
              },
              { key: 'class', header: 'Class', render: row => row.classSection },
              { key: 'pts', header: 'Points', render: row => row.points },
              {
                key: 'chg',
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

      <section>
        <h2 className="mb-3 text-sm font-semibold">Recent merit awards</h2>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          {meritQuery.isLoading ? (
            <LoadingBlock />
          ) : (
            <DataTable
              data={meritEvents}
              keyExtractor={row => row.id}
              emptyMessage="No merit awards yet."
              columns={[
                {
                  key: 'date',
                  header: 'Date',
                  render: row => formatRewardDate(row.date),
                },
                {
                  key: 'student',
                  header: 'Student / class',
                  render: row => (
                    <div>
                      <p className="font-medium">{row.studentName}</p>
                      <p className="text-xs text-[var(--color-text-secondary)]">
                        {row.classSection}
                      </p>
                    </div>
                  ),
                },
                {
                  key: 'source',
                  header: 'Source',
                  render: row => (
                    <Badge label={meritSourceLabel(row.source)} variant="primary" />
                  ),
                },
                { key: 'pts', header: 'Points', render: row => `+${row.points}` },
                { key: 'note', header: 'Note', render: row => row.note || '—' },
              ]}
            />
          )}
        </div>
      </section>
    </ReportLayout>
  );
}
