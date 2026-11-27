'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useCreateSchoolLearnPackMutation,
  useSchoolLearnPacksQuery,
  useSchoolLearnSettingsQuery,
  useUpdateSchoolLearnSettingsMutation,
} from '@/hooks/api/useLearn';
import { ApiError } from '@/lib/api/client';
import { schoolAdminBasePath } from '@/lib/schoolPortal';

export function SchoolAdminLearnScreen({ slug }: { slug: string }) {
  const { showToast } = useToast();
  const settingsQuery = useSchoolLearnSettingsQuery(slug);
  const packsQuery = useSchoolLearnPacksQuery(slug);
  const updateSettings = useUpdateSchoolLearnSettingsMutation(slug);
  const createPack = useCreateSchoolLearnPackMutation(slug);

  const [learnEnabled, setLearnEnabled] = useState(true);
  const [spotlightEnabled, setSpotlightEnabled] = useState(true);
  const [title, setTitle] = useState('');

  useEffect(() => {
    if (!settingsQuery.data) return;
    setLearnEnabled(settingsQuery.data.learnEnabled);
    setSpotlightEnabled(settingsQuery.data.spotlightEnabled);
  }, [settingsQuery.data]);

  const saveSettings = async () => {
    try {
      await updateSettings.mutateAsync({ learnEnabled, spotlightEnabled });
      showToast({ title: 'Learn settings saved' });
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
      const pack = await createPack.mutateAsync({ title: title.trim() });
      setTitle('');
      showToast({ title: 'Pack created' });
      window.location.href = `${schoolAdminBasePath(slug)}/learn/${pack.id}`;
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
        title="Learn & Spotlight"
        subtitle="Curate YouTube lessons by category and class"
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
        <h2 className="text-sm font-semibold">Surfaces</h2>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={learnEnabled}
              onChange={e => setLearnEnabled(e.target.checked)}
            />
            Learn catalog enabled
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={spotlightEnabled}
              onChange={e => setSpotlightEnabled(e.target.checked)}
            />
            Spotlight feed enabled
          </label>
        </div>
        <p className="mt-2 text-xs text-[var(--color-text-secondary)]">
          Students always keep platform-hosted lessons. School picks are YouTube
          embeds only — never rehosted.
        </p>
      </section>

      <section className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">New YouTube pack</h2>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input
              label="Title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Grade 5 Science picks"
            />
          </div>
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
              href={`${base}/learn/${p.id}`}
              className="flex justify-between px-4 py-3 text-sm hover:bg-black/[0.02]">
              <span>
                <span className="font-medium">{p.title}</span>
                <span className="ml-2 text-[var(--color-text-secondary)]">
                  {p.status} · {p._count?.items ?? 0} clips ·{' '}
                  {p._count?.assignments ?? 0} assignments
                </span>
              </span>
              <span>Edit →</span>
            </Link>
          </li>
        ))}
        {packs.length === 0 ? (
          <li className="px-4 py-6 text-sm text-[var(--color-text-secondary)]">
            No school packs yet. Students still get platform Learn + Spotlight.
          </li>
        ) : null}
      </ul>
    </>
  );
}
