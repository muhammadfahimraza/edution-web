'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { useAdminLearnVideosQuery } from '@/hooks/api/useLearn';
import type { LearnVideoQueueDto } from '@/lib/api/learn';

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function statusVariant(status: LearnVideoQueueDto['status']) {
  switch (status) {
    case 'approved':
      return 'success' as const;
    case 'rejected':
      return 'error' as const;
    case 'archived':
      return 'neutral' as const;
    default:
      return 'warning' as const;
  }
}

type TabId = 'all' | 'pending_review' | 'approved' | 'rejected' | 'draft';

const TABS: { id: TabId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending_review', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'draft', label: 'Draft' },
];

/**
 * F6 — Video approval queue (hosted Learn)
 */
export function AdminVideoQueueScreen() {
  const [tab, setTab] = useState<TabId>('pending_review');
  const statusParam = tab === 'all' ? undefined : tab;
  const videosQuery = useAdminLearnVideosQuery(statusParam);
  const allQuery = useAdminLearnVideosQuery();

  const filtered = videosQuery.data ?? [];
  const all = allQuery.data ?? [];

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const v of all) {
      c[v.status] = (c[v.status] ?? 0) + 1;
    }
    return c;
  }, [all]);

  const pendingCount = counts.pending_review ?? 0;

  return (
    <>
      <AdminPageHeader
        title="Video approval"
        subtitle={`${pendingCount} pending review`}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={
              tab === t.id
                ? 'rounded-full bg-[var(--color-primary)] px-4 py-1.5 text-sm font-semibold text-white'
                : 'rounded-full border border-[var(--color-border)] bg-white px-4 py-1.5 text-sm font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]'
            }>
            {t.label}
            {t.id !== 'all' ? (
              <span className="ml-1 opacity-80">({counts[t.id] ?? 0})</span>
            ) : null}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <DataTable
          data={filtered}
          keyExtractor={row => row.id}
          emptyMessage="No videos in this queue."
          columns={[
            {
              key: 'title',
              header: 'Title',
              render: row => (
                <Link
                  href={`/admin/videos/${row.id}`}
                  className="font-medium text-[var(--color-primary)] hover:underline">
                  {row.title}
                </Link>
              ),
            },
            {
              key: 'teacher',
              header: 'Creator',
              render: row => row.creator?.displayName ?? row.creatorName,
            },
            {
              key: 'subject',
              header: 'Subject / topic',
              render: row => (
                <span className="text-[var(--color-text-secondary)]">
                  {row.topic.subject.label} · {row.topic.title}
                </span>
              ),
            },
            {
              key: 'duration',
              header: 'Duration',
              render: row => formatDuration(row.durationSec),
            },
            {
              key: 'status',
              header: 'Status',
              render: row => (
                <Badge label={row.status} variant={statusVariant(row.status)} />
              ),
            },
            {
              key: 'submitted',
              header: 'Updated',
              render: row => new Date(row.updatedAt).toLocaleDateString(),
            },
          ]}
        />
      </div>
    </>
  );
}
