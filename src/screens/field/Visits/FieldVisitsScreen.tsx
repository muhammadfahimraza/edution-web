'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  useFieldMeQuery,
  useFieldVisitsQuery,
} from '@/hooks/api/useField';
import type { FieldVisitDto } from '@/lib/api/field';
import { cn } from '@/lib/utils';
import { LoadingBlock } from '@/components/ui/Skeleton';

function statusVariant(status: FieldVisitDto['status']) {
  if (status === 'completed') return 'success' as const;
  if (status === 'checked_in' || status === 'in_progress') return 'primary' as const;
  if (status === 'cancelled') return 'error' as const;
  return 'neutral' as const;
}

function visitAction(visit: FieldVisitDto) {
  const base = `/s/${visit.schoolSlug}/field/visits/${visit.id}`;
  if (visit.status === 'completed') return { href: `${base}/notes`, label: 'View notes' };
  if (visit.status === 'checked_in' || visit.status === 'in_progress') {
    return { href: `${base}/classes`, label: 'Continue' };
  }
  return { href: `${base}/check-in`, label: 'Check in' };
}

/** J1 — Today's visits */
export function FieldVisitsScreen({ slug }: { slug: string }) {
  const meQuery = useFieldMeQuery();
  const visitsQuery = useFieldVisitsQuery();
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const visits = visitsQuery.data?.visits ?? [];
  const profileName = meQuery.data?.name ?? 'Field assessor';
  const profileRegion = meQuery.data?.region;

  return (
    <>
      <header className="mb-4">
        <h1 className="text-xl font-bold text-[var(--color-text)]">Today&apos;s visits</h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          {profileName}
          {profileRegion ? ` · ${profileRegion}` : null}
        </p>
        <p className="mt-1 text-xs text-[var(--color-text-secondary)]">{today}</p>
      </header>

      {visitsQuery.isPending || meQuery.isPending ? (
        <LoadingBlock />
      ) : visitsQuery.isError ? (
        <p className="text-sm text-[var(--color-error)]">Could not load today&apos;s visits.</p>
      ) : visits.length === 0 ? (
        <p className="text-sm text-[var(--color-text-secondary)]">No visits scheduled for today.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visits.map(visit => {
            const action = visitAction(visit);
            const hrefSlug = visit.schoolSlug || slug;
            const href = action.href.replace(
              `/s/${visit.schoolSlug}/`,
              `/s/${hrefSlug}/`,
            );
            return (
              <li
                key={visit.id}
                className={cn(
                  'rounded-xl border bg-[var(--color-surface)] p-4 shadow-sm',
                  visit.status === 'completed'
                    ? 'border-[var(--color-border)] opacity-80'
                    : 'border-[var(--color-border)]',
                )}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[var(--color-text)]">{visit.schoolName}</p>
                    <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                      {visit.purpose}
                    </p>
                  </div>
                  <Badge
                    label={visit.status.replace('_', ' ')}
                    variant={statusVariant(visit.status)}
                  />
                </div>
                <dl className="mt-3 space-y-1 text-sm">
                  <div className="flex gap-2">
                    <dt className="text-[var(--color-text-secondary)]">Time</dt>
                    <dd>{visit.scheduledTime}</dd>
                  </div>
                  {visit.contactName ? (
                    <div className="flex gap-2">
                      <dt className="text-[var(--color-text-secondary)]">Contact</dt>
                      <dd>{visit.contactName}</dd>
                    </div>
                  ) : null}
                  {visit.address ? (
                    <div>
                      <dt className="text-[var(--color-text-secondary)]">Address</dt>
                      <dd>{visit.address}</dd>
                    </div>
                  ) : null}
                  <div className="flex gap-2">
                    <dt className="text-[var(--color-text-secondary)]">Classes</dt>
                    <dd>{visit.classCount}</dd>
                  </div>
                </dl>
                <Link href={href} className="mt-4 block">
                  <Button
                    label={action.label}
                    fullWidth
                    size="sm"
                    variant={visit.status === 'completed' ? 'outline' : 'primary'}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
