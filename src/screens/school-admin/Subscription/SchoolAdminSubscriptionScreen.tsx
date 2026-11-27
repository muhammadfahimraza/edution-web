'use client';

import { StatCard } from '@/components/admin/StatCard';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { useSchoolSubscriptionQuery } from '@/hooks/api/useSchools';

/** G11 — Subscription / seat usage (contact platform admin for changes). */
export function SchoolAdminSubscriptionScreen({ slug }: { slug: string }) {
  const subscription = useSchoolSubscriptionQuery(slug);
  const data = subscription.data;
  const used = data?.seatsUsed ?? 0;
  const limit = data?.seatLimit ?? 0;
  const pct = limit > 0 ? Math.round((used / limit) * 100) : 0;
  const remaining = Math.max(limit - used, 0);

  return (
    <>
      <AdminPageHeader
        title="Subscription & seats"
        subtitle="Seat usage for your school. Billing changes go through Edu Station admin."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Billing status"
          value={data?.billingActive ? 'Active' : 'Inactive'}
          change={data ? `PKR ${data.pricePerSeatPkr}/seat` : '—'}
        />
        <StatCard
          label="Seats used"
          value={used.toLocaleString()}
          change={`${remaining.toLocaleString()} remaining`}
          trend={pct > 90 ? 'down' : 'neutral'}
        />
        <StatCard label="Seat limit" value={limit.toLocaleString()} />
        <StatCard label="Utilization" value={`${pct}%`} trend={pct > 90 ? 'down' : 'up'} />
      </div>

      <section className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Seat usage</h2>
          <Badge
            label={pct >= 95 ? 'Near limit' : subscription.isLoading ? 'Loading' : 'Healthy'}
            variant={pct >= 95 ? 'warning' : 'success'}
          />
        </div>
        <div className="mt-4 h-4 overflow-hidden rounded-full bg-[var(--color-background)]">
          <div
            className="h-full rounded-full bg-[var(--color-primary)] transition-all"
            style={{ width: `${Math.min(pct, 100)}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
          {used.toLocaleString()} of {limit.toLocaleString()} student seats in use
        </p>
      </section>

      <section className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">Need more seats or a rate change?</h2>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
          {data?.message ??
            'Contact the Edu Station platform admin to update seat limits, per-seat pricing, or billing status.'}
        </p>
      </section>
    </>
  );
}
