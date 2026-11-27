'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useCreateSchoolGamePackMutation,
  useSchoolGamePacksQuery,
} from '@/hooks/api/useGames';
import { ApiError } from '@/lib/api/client';
import { GAME_SLUG_OPTIONS } from '@/lib/api/games';
import { schoolTeacherBasePath } from '@/lib/schoolPortal';

export function TeacherGamesScreen({ slug }: { slug: string }) {
  const { showToast } = useToast();
  const packsQuery = useSchoolGamePacksQuery(slug);
  const createPack = useCreateSchoolGamePackMutation(slug);
  const [title, setTitle] = useState('');
  const [gameSlug, setGameSlug] = useState('game-wordsearch');
  const base = schoolTeacherBasePath(slug);
  const packs = (packsQuery.data ?? []).filter(p => p.scope === 'school');

  const onCreate = async () => {
    if (!title.trim()) return;
    try {
      const pack = await createPack.mutateAsync({
        title: title.trim(),
        gameSlugs: [gameSlug],
      });
      window.location.href = `${base}/games/${pack.id}`;
    } catch (err) {
      showToast({
        title: 'Could not create pack',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Play content"
        subtitle="Create and assign content for your classes"
      />

      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">New pack</h2>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input
              label="Title"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
          </div>
          <label className="text-sm">
            <span className="mb-1 block text-[var(--color-text-secondary)]">Game</span>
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
          </label>
          <Button
            label="Create"
            size="sm"
            onClick={() => void onCreate()}
            disabled={!title.trim() || createPack.isPending}
          />
        </div>
      </section>

      <ul className="mt-6 divide-y divide-[var(--color-border)] rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        {packs.map(p => (
          <li key={p.id}>
            <Link
              href={`${base}/games/${p.id}`}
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
        {packs.length === 0 ? (
          <li className="px-4 py-6 text-sm text-[var(--color-text-secondary)]">
            No packs yet. Students still get platform defaults.
          </li>
        ) : null}
      </ul>
    </>
  );
}
