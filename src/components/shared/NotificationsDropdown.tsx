'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { AppIcon } from '@/components/ui/AppIcon';
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from '@/hooks/api/useNotifications';
import { resolveNotificationHref } from '@/lib/api/notifications';

export type NotificationsDropdownProps = {
  slug: string;
  className?: string;
};

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

/** K3 — Notifications dropdown (header) */
export function NotificationsDropdown({ slug, className }: NotificationsDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const query = useNotificationsQuery({ limit: 10 });
  const markRead = useMarkNotificationReadMutation();
  const markAll = useMarkAllNotificationsReadMutation();
  const items = query.data?.notifications ?? [];
  const unread = items.filter(n => !n.read).length;

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
        className="relative flex size-9 items-center justify-center rounded-lg border border-[var(--color-border)] bg-white hover:bg-[var(--color-background)]">
        <AppIcon name="bell" size={18} className="text-[var(--color-text-secondary)]" />
        {unread > 0 ? (
          <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-[var(--color-error)] text-[10px] font-bold text-white">
            {unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-3">
            <p className="text-sm font-semibold">Notifications</p>
            {unread > 0 ? (
              <button
                type="button"
                onClick={() => markAll.mutate()}
                className="text-xs font-medium text-[var(--color-primary)] hover:underline">
                Mark all read
              </button>
            ) : null}
          </div>
          <ul className="max-h-72 overflow-y-auto">
            {items.slice(0, 5).map(n => (
              <li
                key={n.id}
                className={cn(
                  'border-b border-[var(--color-border)] last:border-0',
                  !n.read && 'bg-[var(--color-primary-light)]/20',
                )}>
                <Link
                  href={resolveNotificationHref(slug, n.href)}
                  onClick={() => {
                    if (!n.read) markRead.mutate(n.id);
                    setOpen(false);
                  }}
                  className="block px-4 py-3 text-sm hover:bg-[var(--color-background)]">
                  <p className="font-medium text-[var(--color-text)]">{n.title}</p>
                  <p className="text-xs text-[var(--color-text-secondary)]">{n.body}</p>
                  <p className="mt-1 text-[10px] text-[var(--color-text-secondary)]">
                    {formatTime(n.time || n.createdAt)}
                  </p>
                </Link>
              </li>
            ))}
            {items.length === 0 ? (
              <li className="px-4 py-6 text-center text-xs text-[var(--color-text-secondary)]">
                No notifications
              </li>
            ) : null}
          </ul>
          <div className="border-t border-[var(--color-border)] px-4 py-2">
            <Link
              href={`/s/${slug}/notifications`}
              onClick={() => setOpen(false)}
              className="text-xs font-medium text-[var(--color-primary)] hover:underline">
              View all
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
