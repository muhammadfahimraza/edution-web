'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useCreateSchoolGamePackMutation,
  useSchoolGamePacksQuery,
  useSchoolGameSettingsQuery,
  useUpdateSchoolGameSettingsMutation,
} from '@/hooks/api/useGames';
import { ApiError } from '@/lib/api/client';
import { GAME_SLUG_OPTIONS } from '@/lib/api/games';
import { schoolAdminBasePath } from '@/lib/schoolPortal';

export function SchoolAdminGamesScreen({ slug }: { slug: string }) {
  const { showToast } = useToast();
  const settingsQuery = useSchoolGameSettingsQuery(slug);
  const packsQuery = useSchoolGamePacksQuery(slug);
  const updateSettings = useUpdateSchoolGameSettingsMutation(slug);
  const createPack = useCreateSchoolGamePackMutation(slug);

  const [quizEnabled, setQuizEnabled] = useState(true);
  const [arcadeEnabled, setArcadeEnabled] = useState(true);
  const [dailyCapPerGame, setDailyCapPerGame] = useState(150);
  const [dailyCapGlobal, setDailyCapGlobal] = useState(500);
  const [title, setTitle] = useState('');
  const [gameSlug, setGameSlug] = useState('game-wordsearch');

  useEffect(() => {
    if (!settingsQuery.data) return;
    setQuizEnabled(settingsQuery.data.quizEnabled);
    setArcadeEnabled(settingsQuery.data.arcadeEnabled);
    setDailyCapPerGame(settingsQuery.data.dailyCapPerGame);
    setDailyCapGlobal(settingsQuery.data.dailyCapGlobal);
  }, [settingsQuery.data]);

  const saveSettings = async () => {
    try {
      await updateSettings.mutateAsync({
        quizEnabled,
        arcadeEnabled,
        dailyCapPerGame,
        dailyCapGlobal,
      });
      showToast({ title: 'Play settings saved' });
    } catch (err) {
      showToast({
        title: 'Could not save settings',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  const onCreate = async () => {
    if (!title.trim()) return;
    try {
      const pack = await createPack.mutateAsync({
        title: title.trim(),
        gameSlugs: [gameSlug],
      });
      setTitle('');
      showToast({ title: 'Pack created' });
      window.location.href = `${schoolAdminBasePath(slug)}/games/${pack.id}`;
    } catch (err) {
      showToast({
        title: 'Could not create pack',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  const base = schoolAdminBasePath(slug);
  const packs = packsQuery.data ?? [];

  return (
    <>
      <AdminPageHeader
        title="Play games"
        subtitle="School settings and content packs"
        actions={
          <Button
            label={updateSettings.isPending ? 'Saving…' : 'Save settings'}
            size="sm"
            onClick={() => void saveSettings()}
            disabled={updateSettings.isPending}
          />
        }
      />

      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">Settings</h2>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={quizEnabled}
              onChange={e => setQuizEnabled(e.target.checked)}
            />
            Quizzes enabled
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={arcadeEnabled}
              onChange={e => setArcadeEnabled(e.target.checked)}
            />
            Arcade enabled
          </label>
        </div>
        <div className="mt-4 grid max-w-md gap-3 sm:grid-cols-2">
          <Input
            label="Daily cap per game"
            type="number"
            value={String(dailyCapPerGame)}
            onChange={e => setDailyCapPerGame(Number(e.target.value) || 0)}
          />
          <Input
            label="Daily cap global"
            type="number"
            value={String(dailyCapGlobal)}
            onChange={e => setDailyCapGlobal(Number(e.target.value) || 0)}
          />
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">Create pack</h2>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input
              label="Title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Grade 5 Word Search words"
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
            label={createPack.isPending ? 'Creating…' : 'Create'}
            size="sm"
            onClick={() => void onCreate()}
            disabled={createPack.isPending || !title.trim()}
          />
        </div>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold">Packs</h2>
        <ul className="divide-y divide-[var(--color-border)] rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          {packs.map(p => (
            <li key={p.id}>
              <Link
                href={`${base}/games/${p.id}`}
                className="flex items-center justify-between px-4 py-3 text-sm hover:bg-black/[0.02]">
                <span>
                  <span className="font-medium">{p.title}</span>
                  <span className="ml-2 text-[var(--color-text-secondary)]">
                    {p.status} · {p.gameSlugs.join(', ')} · {p._count?.items ?? 0} items
                  </span>
                </span>
                <span className="text-[var(--color-text-secondary)]">Edit →</span>
              </Link>
            </li>
          ))}
          {packs.length === 0 ? (
            <li className="px-4 py-6 text-sm text-[var(--color-text-secondary)]">
              No school packs yet. Platform defaults still power Play with zero setup.
            </li>
          ) : null}
        </ul>
      </section>
    </>
  );
}
