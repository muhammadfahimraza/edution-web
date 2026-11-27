'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useAdminGamePacksQuery,
  useCreateAdminGamePackMutation,
  useSeedAdminGameDefaultsMutation,
} from '@/hooks/api/useGames';
import { ApiError } from '@/lib/api/client';
import { GAME_SLUG_OPTIONS } from '@/lib/api/games';

export function AdminGamesScreen() {
  const { showToast } = useToast();
  const packsQuery = useAdminGamePacksQuery();
  const createPack = useCreateAdminGamePackMutation();
  const seedDefaults = useSeedAdminGameDefaultsMutation();
  const [title, setTitle] = useState('');
  const [gameSlug, setGameSlug] = useState('game-math-sprint');
  const packs = packsQuery.data ?? [];

  const onCreate = async () => {
    if (!title.trim()) return;
    try {
      const pack = await createPack.mutateAsync({
        title: title.trim(),
        gameSlugs: [gameSlug],
      });
      window.location.href = `/admin/games/${pack.id}`;
    } catch (err) {
      showToast({
        title: 'Create failed',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  const onSeed = async () => {
    try {
      const res = await seedDefaults.mutateAsync();
      showToast({ title: 'Seeded', body: res.message });
    } catch (err) {
      showToast({
        title: 'Seed failed',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Play games"
        subtitle="Platform default packs"
        actions={
          <Button
            label={seedDefaults.isPending ? 'Seeding…' : 'Ensure definitions'}
            size="sm"
            variant="secondary"
            onClick={() => void onSeed()}
          />
        }
      />

      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">Create platform pack</h2>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input label="Title" value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <select
            className="rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm"
            value={gameSlug}
            onChange={e => setGameSlug(e.target.value)}>
            {GAME_SLUG_OPTIONS.map(g => (
              <option key={g.slug} value={g.slug}>
                {g.label}
              </option>
            ))}
          </select>
          <Button label="Create" size="sm" onClick={() => void onCreate()} />
        </div>
      </section>

      <ul className="mt-6 divide-y divide-[var(--color-border)] rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        {packs.map(p => (
          <li key={p.id}>
            <Link
              href={`/admin/games/${p.id}`}
              className="flex justify-between px-4 py-3 text-sm hover:bg-black/[0.02]">
              <span>
                <span className="font-medium">{p.title}</span>
                <span className="ml-2 text-[var(--color-text-secondary)]">
                  {p.status} · {p._count?.items ?? 0} items
                </span>
              </span>
              <span>Edit →</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
