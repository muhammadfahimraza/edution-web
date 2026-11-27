'use client';

import { useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useAddAdminYoutubeAllowlistMutation,
  useAdminSpotlightClipsQuery,
  useAdminYoutubeAllowlistQuery,
  useUpsertAdminSpotlightClipMutation,
} from '@/hooks/api/useLearn';
import { ApiError } from '@/lib/api/client';

export function AdminSpotlightScreen() {
  const { showToast } = useToast();
  const clipsQuery = useAdminSpotlightClipsQuery();
  const allowlistQuery = useAdminYoutubeAllowlistQuery();
  const upsertClip = useUpsertAdminSpotlightClipMutation();
  const addChannel = useAddAdminYoutubeAllowlistMutation();

  const [urlOrId, setUrlOrId] = useState('');
  const [subjectSlug, setSubjectSlug] = useState('math');
  const [channelId, setChannelId] = useState('');
  const [channelTitle, setChannelTitle] = useState('');
  const [title, setTitle] = useState('');
  const [newChannelId, setNewChannelId] = useState('');
  const [newChannelTitle, setNewChannelTitle] = useState('');

  const onAddClip = async () => {
    if (!urlOrId.trim()) return;
    try {
      await upsertClip.mutateAsync({
        urlOrId: urlOrId.trim(),
        subjectSlugs: subjectSlug ? [subjectSlug] : [],
        status: 'approved',
        title: title.trim() || undefined,
        channelId: channelId.trim() || undefined,
        channelTitle: channelTitle.trim() || undefined,
      });
      setUrlOrId('');
      setTitle('');
      showToast({ title: 'Spotlight clip added' });
    } catch (err) {
      showToast({
        title: 'Could not add clip',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  const onAddAllowlist = async () => {
    if (!newChannelId.trim() || !newChannelTitle.trim()) return;
    try {
      await addChannel.mutateAsync({
        channelId: newChannelId.trim(),
        title: newChannelTitle.trim(),
      });
      setNewChannelId('');
      setNewChannelTitle('');
      showToast({ title: 'Channel allowlisted' });
    } catch (err) {
      showToast({
        title: 'Could not add channel',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  const clips = clipsQuery.data ?? [];
  const channels = allowlistQuery.data ?? [];

  return (
    <>
      <AdminPageHeader
        title="Spotlight"
        subtitle="Platform curated YouTube clips and channel allowlist"
      />

      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">Add clip</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Input
            label="URL or video ID"
            value={urlOrId}
            onChange={e => setUrlOrId(e.target.value)}
          />
          <Input
            label="Subject slug"
            value={subjectSlug}
            onChange={e => setSubjectSlug(e.target.value)}
          />
          <Input label="Title override" value={title} onChange={e => setTitle(e.target.value)} />
          <Input
            label="Channel ID"
            value={channelId}
            onChange={e => setChannelId(e.target.value)}
          />
          <Input
            label="Channel title"
            value={channelTitle}
            onChange={e => setChannelTitle(e.target.value)}
          />
        </div>
        <div className="mt-3">
          <Button
            label="Add approved clip"
            size="sm"
            onClick={() => void onAddClip()}
            disabled={!urlOrId.trim() || upsertClip.isPending}
          />
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">Clips ({clips.length})</h2>
        <ul className="mt-3 max-h-80 divide-y divide-[var(--color-border)] overflow-auto text-sm">
          {clips.map(c => (
            <li key={c.id} className="py-2">
              <span className="font-medium">{c.title}</span>
              <span className="ml-2 text-[var(--color-text-secondary)]">
                {c.channelTitle} · {c.youtubeVideoId} · {c.status}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">Channel allowlist</h2>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <Input
            label="Channel ID"
            value={newChannelId}
            onChange={e => setNewChannelId(e.target.value)}
          />
          <Input
            label="Title"
            value={newChannelTitle}
            onChange={e => setNewChannelTitle(e.target.value)}
          />
          <Button label="Allowlist" size="sm" onClick={() => void onAddAllowlist()} />
        </div>
        <ul className="mt-3 text-sm text-[var(--color-text-secondary)]">
          {channels.map(ch => (
            <li key={ch.id}>
              {ch.title} · {ch.channelId} · {ch.enabled ? 'on' : 'off'}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
