'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from '@/hooks/api/useNotifications';
import { resolveNotificationHref } from '@/lib/api/notifications';
import { cn } from '@/lib/utils';
import { LoadingBlock } from '@/components/ui/Skeleton';

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

/** K3 — Notifications full page */
export function SharedNotificationsScreen({ slug }: { slug: string }) {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const query = useNotificationsQuery();
  const markRead = useMarkNotificationReadMutation();
  const markAll = useMarkAllNotificationsReadMutation();
  const items = query.data?.notifications ?? [];
  const filtered = filter === 'unread' ? items.filter(n => !n.read) : items;

  return (
    <>
      <AdminPageHeader
        title="Notifications"
        subtitle="All alerts for your school"
        actions={
          <Button
            label="Mark all read"
            size="sm"
            variant="outline"
            onClick={() => markAll.mutate()}
            disabled={markAll.isPending || items.every(n => n.read)}
          />
        }
      />

      {query.isPending ? (
        <LoadingBlock />
      ) : (
        <>
          <div className="mb-4 flex gap-2">
            {(['all', 'unread'] as const).map(f => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={
                  filter === f
                    ? 'rounded-full bg-[var(--color-primary)] px-4 py-1.5 text-sm font-semibold text-white'
                    : 'rounded-full border border-[var(--color-border)] bg-white px-4 py-1.5 text-sm font-medium text-[var(--color-text-secondary)]'
                }>
                {f === 'all' ? 'All' : 'Unread'}
              </button>
            ))}
          </div>

          <ul className="flex flex-col gap-2">
            {filtered.length === 0 ? (
              <li className="text-sm text-[var(--color-text-secondary)]">No notifications.</li>
            ) : null}
            {filtered.map(n => (
              <li
                key={n.id}
                className={cn(
                  'rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4',
                  !n.read && 'border-[var(--color-primary)]/40 bg-[var(--color-primary-light)]/20',
                )}>
                <Link
                  href={resolveNotificationHref(slug, n.href)}
                  className="block"
                  onClick={() => {
                    if (!n.read) markRead.mutate(n.id);
                  }}>
                  <p className="font-semibold">{n.title}</p>
                  <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{n.body}</p>
                  <p className="mt-2 text-xs text-[var(--color-text-secondary)]">
                    {formatTime(n.time || n.createdAt)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
