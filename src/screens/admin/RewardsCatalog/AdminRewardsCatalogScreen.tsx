'use client';

import { FormEvent, useMemo, useState } from 'react';
import { DataTable } from '@/components/admin/DataTable';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { RewardCard } from '@/components/shared/RewardCard';
import {
  useAdminRewardsQuery,
  useCreateAdminRewardMutation,
  useUpdateAdminRewardMutation,
} from '@/hooks/api/useRewards';
import { ApiError } from '@/lib/api/client';
import {
  coerceRewardIcon,
  type RewardCategory,
  type RewardSkuDto,
} from '@/lib/api/rewards';
import { cn } from '@/lib/utils';
import { LoadingBlock } from '@/components/ui/Skeleton';

function categoryVariant(cat: RewardCategory) {
  if (cat === 'physical') return 'primary' as const;
  if (cat === 'digital') return 'accent' as const;
  return 'neutral' as const;
}

/** F10 — Rewards catalog */
export function AdminRewardsCatalogScreen() {
  const { showToast } = useToast();
  const rewardsQuery = useAdminRewardsQuery();
  const createReward = useCreateAdminRewardMutation();
  const updateReward = useUpdateAdminRewardMutation();
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'grid' | 'table'>('grid');
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<RewardCategory>('physical');
  const [pointsCost, setPointsCost] = useState('100');
  const [stock, setStock] = useState('25');

  const skus = rewardsQuery.data?.rewards ?? [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return skus;
    return skus.filter(
      s => s.name.toLowerCase().includes(q) || s.category.includes(q),
    );
  }, [query, skus]);

  const toggleActive = (sku: RewardSkuDto) => {
    updateReward.mutate(
      { id: sku.id, patch: { active: !sku.active } },
      {
        onSuccess: () => {
          showToast({
            title: sku.active ? 'SKU deactivated' : 'SKU activated',
            body: sku.name,
          });
        },
        onError: err => {
          showToast({
            title: 'Update failed',
            body: err instanceof ApiError ? err.message : 'Could not update SKU',
            variant: 'error',
          });
        },
      },
    );
  };

  const submitSku = (e: FormEvent) => {
    e.preventDefault();
    const pts = Number.parseInt(pointsCost, 10);
    const stk = Number.parseInt(stock, 10);
    if (!name.trim()) {
      showToast({ title: 'Name required', variant: 'error' });
      return;
    }
    if (!Number.isInteger(pts) || pts < 1) {
      showToast({ title: 'Points must be a positive integer', variant: 'error' });
      return;
    }
    if (!Number.isInteger(stk) || stk < -1) {
      showToast({
        title: 'Stock must be >= -1 (−1 = unlimited)',
        variant: 'error',
      });
      return;
    }
    createReward.mutate(
      {
        name: name.trim(),
        description: description.trim() || undefined,
        category,
        pointsCost: pts,
        stock: stk,
        active: true,
        iconKey: 'gift',
      },
      {
        onSuccess: sku => {
          showToast({ title: 'SKU created', body: sku.name });
          setAddOpen(false);
          setName('');
          setDescription('');
          setCategory('physical');
          setPointsCost('100');
          setStock('25');
        },
        onError: err => {
          showToast({
            title: 'Could not create SKU',
            body: err instanceof ApiError ? err.message : 'Try again',
            variant: 'error',
          });
        },
      },
    );
  };

  return (
    <>
      <AdminPageHeader
        title="Rewards catalog"
        subtitle="Platform-wide SKUs redeemable with student points"
        actions={
          <Button label="Add SKU" size="sm" onClick={() => setAddOpen(true)} />
        }
      />

      <div className="mb-4 flex w-full flex-col gap-3">
        <Input
          label="Search SKUs"
          placeholder="Name or category…"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <span className="text-sm font-medium text-[var(--color-text)]">View</span>
          <div
            role="radiogroup"
            aria-label="Catalog view"
            className="inline-flex w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-1 sm:w-auto">
            {(['grid', 'table'] as const).map(v => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={view === v}
                onClick={() => setView(v)}
                className={cn(
                  'min-h-10 flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors sm:min-w-[5.5rem] sm:flex-initial',
                  view === v
                    ? 'bg-[var(--color-primary)] text-white shadow-sm'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]',
                )}>
                {v === 'grid' ? 'Grid' : 'Table'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {rewardsQuery.isLoading ? (
        <LoadingBlock />
      ) : rewardsQuery.isError ? (
        <p className="text-sm text-[var(--color-error)]">
          {rewardsQuery.error instanceof ApiError
            ? rewardsQuery.error.message
            : 'Could not load rewards catalog.'}
        </p>
      ) : view === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(sku => (
            <RewardCard
              key={sku.id}
              id={sku.id}
              name={sku.name}
              icon={coerceRewardIcon(sku.iconKey ?? sku.icon)}
              category={sku.category}
              pointsCost={sku.pointsCost}
              stock={sku.stock}
              active={sku.active}
              onToggleActive={() => toggleActive(sku)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <DataTable
            data={filtered}
            keyExtractor={row => row.id}
            emptyMessage="No SKUs match."
            columns={[
              {
                key: 'name',
                header: 'SKU',
                render: row => <span className="font-medium">{row.name}</span>,
              },
              {
                key: 'cat',
                header: 'Category',
                render: row => (
                  <Badge label={row.category} variant={categoryVariant(row.category)} />
                ),
              },
              { key: 'pts', header: 'Points', render: row => row.pointsCost },
              {
                key: 'stock',
                header: 'Stock',
                render: row => (row.stock < 0 ? '∞' : row.stock),
              },
              {
                key: 'active',
                header: 'Status',
                render: row => (
                  <Badge
                    label={row.active ? 'Active' : 'Inactive'}
                    variant={row.active ? 'success' : 'neutral'}
                  />
                ),
              },
              {
                key: 'actions',
                header: '',
                render: row => (
                  <button
                    type="button"
                    className="text-sm text-[var(--color-primary)] hover:underline"
                    onClick={() => toggleActive(row)}>
                    Toggle
                  </button>
                ),
              },
            ]}
          />
        </div>
      )}

      {addOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add reward SKU">
          <form
            onSubmit={submitSku}
            className="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-lg">
            <h2 className="mb-4 text-lg font-semibold">Add SKU</h2>
            <div className="flex flex-col gap-3">
              <Input
                label="Name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
              <Input
                label="Description"
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-medium">Category</span>
                <select
                  className="min-h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3"
                  value={category}
                  onChange={e => setCategory(e.target.value as RewardCategory)}>
                  <option value="physical">Physical</option>
                  <option value="digital">Digital</option>
                  <option value="experience">Experience</option>
                </select>
              </label>
              <Input
                label="Points cost"
                type="number"
                min={1}
                value={pointsCost}
                onChange={e => setPointsCost(e.target.value)}
              />
              <Input
                label="Stock (−1 = unlimited)"
                type="number"
                min={-1}
                value={stock}
                onChange={e => setStock(e.target.value)}
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                label="Cancel"
                variant="secondary"
                onClick={() => setAddOpen(false)}
                disabled={createReward.isPending}
              />
              <Button
                type="submit"
                label="Create SKU"
                loading={createReward.isPending}
              />
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
