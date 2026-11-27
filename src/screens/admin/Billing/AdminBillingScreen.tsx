'use client';

import { useEffect, useMemo, useState } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { StatCard } from '@/components/admin/StatCard';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useAdminSchoolsQuery,
  useUpdateSchoolBillingMutation,
} from '@/hooks/api/useAdminSchools';
import { ApiError } from '@/lib/api/client';
import type { AdminSchoolRow } from '@/lib/api/admin-schools';

/**
 * F4 — Platform admin seat / billing controls (manual for now).
 */
export function AdminBillingScreen() {
  const { showToast } = useToast();
  const schoolsQuery = useAdminSchoolsQuery();
  const updateBilling = useUpdateSchoolBillingMutation();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<AdminSchoolRow | null>(null);
  const [seatLimit, setSeatLimit] = useState('');
  const [pricePerSeatPkr, setPricePerSeatPkr] = useState('');
  const [billingActive, setBillingActive] = useState(true);

  const schools = schoolsQuery.data?.schools ?? [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return schools;
    return schools.filter(
      r =>
        r.name.toLowerCase().includes(q) ||
        r.slug.toLowerCase().includes(q) ||
        (r.contactEmail ?? '').toLowerCase().includes(q),
    );
  }, [query, schools]);

  const activeCount = schools.filter(s => s.billingActive).length;
  const inactiveCount = schools.length - activeCount;

  useEffect(() => {
    if (!editing) return;
    setSeatLimit(String(editing.seatLimit));
    setPricePerSeatPkr(String(editing.pricePerSeatPkr));
    setBillingActive(editing.billingActive);
  }, [editing]);

  const saveEdit = async () => {
    if (!editing) return;
    const seats = Number(seatLimit);
    const rate = Number(pricePerSeatPkr);
    if (!Number.isFinite(seats) || seats < 1) {
      showToast({ title: 'Invalid seats', body: 'Seat limit must be at least 1.', variant: 'error' });
      return;
    }
    if (seats < editing.studentCount) {
      showToast({
        title: 'Seat limit too low',
        body: `${editing.name} already has ${editing.studentCount} enrolled students.`,
        variant: 'error',
      });
      return;
    }
    if (!Number.isFinite(rate) || rate < 1) {
      showToast({
        title: 'Invalid rate',
        body: 'Price per seat must be at least PKR 1.',
        variant: 'error',
      });
      return;
    }
    try {
      await updateBilling.mutateAsync({
        schoolId: editing.id,
        seatLimit: Math.round(seats),
        pricePerSeatPkr: Math.round(rate),
        billingActive,
      });
      showToast({ title: 'Billing updated', body: `${editing.name} saved.` });
      setEditing(null);
    } catch (error) {
      showToast({
        title: 'Update failed',
        body: error instanceof ApiError ? error.message : 'Please try again',
        variant: 'error',
      });
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Billing"
        subtitle="Set seat limits, per-seat rate, and billing active status. Full invoicing comes later."
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Schools" value={String(schools.length)} />
        <StatCard label="Billing active" value={String(activeCount)} />
        <StatCard label="Billing inactive" value={String(inactiveCount)} />
      </div>

      <div className="mb-4 max-w-md">
        <Input
          label="Search schools"
          placeholder="Name, slug, or email…"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <DataTable
          data={filtered}
          keyExtractor={row => row.id}
          emptyMessage={
            schoolsQuery.isLoading ? 'Loading…' : 'No schools yet. Create one from Schools → Add school.'
          }
          columns={[
            {
              key: 'school',
              header: 'School',
              render: row => (
                <div>
                  <p className="font-medium">{row.name}</p>
                  <p className="text-xs text-[var(--color-text-secondary)]">/s/{row.slug}</p>
                </div>
              ),
            },
            {
              key: 'seats',
              header: 'Seats used / limit',
              render: row => {
                const pct = Math.round((row.studentCount / Math.max(row.seatLimit, 1)) * 100);
                const over = row.studentCount >= row.seatLimit;
                return (
                  <div>
                    <span className={over ? 'font-semibold text-[var(--color-error)]' : ''}>
                      {row.studentCount.toLocaleString()} / {row.seatLimit.toLocaleString()}
                    </span>
                    <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-[var(--color-border)]">
                      <div
                        className="h-full rounded-full bg-[var(--color-primary)]"
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              },
            },
            {
              key: 'rate',
              header: 'PKR / seat',
              render: row => row.pricePerSeatPkr.toLocaleString(),
            },
            {
              key: 'billing',
              header: 'Billing',
              render: row => (
                <Badge
                  label={row.billingActive ? 'Active' : 'Inactive'}
                  variant={row.billingActive ? 'success' : 'neutral'}
                />
              ),
            },
            {
              key: 'actions',
              header: '',
              className: 'text-right',
              render: row => (
                <button
                  type="button"
                  className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                  onClick={() => setEditing(row)}>
                  Edit
                </button>
              ),
            },
          ]}
        />
      </div>

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-lg">
            <h2 className="text-lg font-semibold">Edit billing — {editing.name}</h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Negotiated seats and rate for this school. No automated invoices yet.
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <Input
                label="Seat limit"
                type="number"
                min={1}
                value={seatLimit}
                onChange={e => setSeatLimit(e.target.value)}
              />
              <Input
                label="Price per seat (PKR)"
                type="number"
                min={1}
                value={pricePerSeatPkr}
                onChange={e => setPricePerSeatPkr(e.target.value)}
                hint="Standard is 100; discounts e.g. 50 are fine."
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={billingActive}
                  onChange={e => setBillingActive(e.target.checked)}
                  className="size-4"
                />
                Billing active
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                label="Cancel"
                variant="ghost"
                size="sm"
                onClick={() => setEditing(null)}
              />
              <Button
                label="Save"
                size="sm"
                loading={updateBilling.isPending}
                onClick={() => {
                  void saveEdit();
                }}
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
