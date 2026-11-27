'use client';

import { useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import {
  useAddSchoolYoutubeClipMutation,
  useAssignSchoolLearnPackMutation,
  usePreviewSchoolLearnMutation,
  usePublishSchoolLearnPackMutation,
  useSchoolLearnPackQuery,
} from '@/hooks/api/useLearn';
import { useTeacherClassesQuery } from '@/hooks/api/useTeacher';
import { ApiError } from '@/lib/api/client';
import { LoadingBlock } from '@/components/ui/Skeleton';

export function SchoolAdminLearnPackScreen({
  slug,
  packId,
}: {
  slug: string;
  packId: string;
}) {
  const { showToast } = useToast();
  const packQuery = useSchoolLearnPackQuery(slug, packId);
  const classesQuery = useTeacherClassesQuery(slug);
  const addClip = useAddSchoolYoutubeClipMutation(slug, packId);
  const publish = usePublishSchoolLearnPackMutation(slug, packId);
  const assign = useAssignSchoolLearnPackMutation(slug, packId);
  const preview = usePreviewSchoolLearnMutation(slug);

  const [urlOrId, setUrlOrId] = useState('');
  const [subjectSlug, setSubjectSlug] = useState('math');
  const [channelId, setChannelId] = useState('UC4a-Gbdw7vOaccHmFo40b9g');
  const [channelTitle, setChannelTitle] = useState('Khan Academy');
  const [titleOverride, setTitleOverride] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [gradeLabel, setGradeLabel] = useState('');
  const [surface, setSurface] = useState<'learn' | 'spotlight' | 'both'>('both');
  const [previewText, setPreviewText] = useState('');

  const pack = packQuery.data;

  const onAdd = async () => {
    if (!urlOrId.trim()) return;
    try {
      await addClip.mutateAsync({
        urlOrId: urlOrId.trim(),
        subjectSlugs: subjectSlug ? [subjectSlug] : [],
        channelId: channelId.trim() || undefined,
        channelTitle: channelTitle.trim() || undefined,
        title: titleOverride.trim() || undefined,
      });
      setUrlOrId('');
      setTitleOverride('');
      showToast({ title: 'YouTube clip added' });
    } catch (err) {
      showToast({
        title: 'Could not add clip',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  const onPublish = async () => {
    try {
      await publish.mutateAsync();
      showToast({ title: 'Pack published' });
    } catch (err) {
      showToast({
        title: 'Publish failed',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  const onAssign = async () => {
    try {
      await assign.mutateAsync({
        classSectionId: sectionId || undefined,
        gradeLabel: gradeLabel || undefined,
        surface,
      });
      showToast({ title: 'Assignment saved' });
    } catch (err) {
      showToast({
        title: 'Assign failed',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  const onPreview = async () => {
    try {
      const res = await preview.mutateAsync({
        classSectionId: sectionId || undefined,
        gradeLabel: gradeLabel || undefined,
      });
      setPreviewText(JSON.stringify(res.schoolPicks.slice(0, 12), null, 2));
    } catch (err) {
      showToast({
        title: 'Preview failed',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  if (packQuery.isLoading) {
    return <LoadingBlock />;
  }

  if (packQuery.isError || !pack) {
    return (
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
        <p className="text-sm font-semibold">Pack unavailable</p>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          {packQuery.error instanceof ApiError
            ? packQuery.error.message
            : 'You may not have access to this pack, or it was deleted.'}
        </p>
      </div>
    );
  }

  const sections = classesQuery.data?.classes ?? [];

  return (
    <>
      <AdminPageHeader
        title={pack.title}
        subtitle={`${pack.status} · ${pack.items.length} clips · YouTube embeds only`}
        actions={
          <Button
            label={publish.isPending ? 'Publishing…' : 'Publish'}
            size="sm"
            onClick={() => void onPublish()}
            disabled={publish.isPending || pack.status === 'published'}
          />
        }
      />

      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">Paste YouTube URL or ID</h2>
        <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
          Server validates embeddability and channel allowlist. Provide channel id
          when YouTube Data API key is not configured.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Input
            label="URL or video ID"
            value={urlOrId}
            onChange={e => setUrlOrId(e.target.value)}
            placeholder="https://youtu.be/… or 11-char id"
          />
          <Input
            label="Subject slug"
            value={subjectSlug}
            onChange={e => setSubjectSlug(e.target.value)}
            placeholder="math"
          />
          <Input
            label="Channel ID (allowlist)"
            value={channelId}
            onChange={e => setChannelId(e.target.value)}
          />
          <Input
            label="Channel title"
            value={channelTitle}
            onChange={e => setChannelTitle(e.target.value)}
          />
          <Input
            label="Title override (optional)"
            value={titleOverride}
            onChange={e => setTitleOverride(e.target.value)}
          />
        </div>
        <div className="mt-3">
          <Button
            label={addClip.isPending ? 'Adding…' : 'Add clip'}
            size="sm"
            onClick={() => void onAdd()}
            disabled={!urlOrId.trim() || addClip.isPending}
          />
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">Clips in pack</h2>
        <ul className="mt-3 divide-y divide-[var(--color-border)] text-sm">
          {pack.items.map(item => {
            const p = item.payload as {
              title?: string;
              channelTitle?: string;
              youtubeVideoId?: string;
            };
            return (
              <li key={item.id} className="py-2">
                <span className="font-medium">{p.title ?? item.contentKey}</span>
                <span className="ml-2 text-[var(--color-text-secondary)]">
                  {p.channelTitle} · {p.youtubeVideoId} ·{' '}
                  {(item.subjectSlugs ?? []).join(', ') || 'any subject'}
                </span>
              </li>
            );
          })}
          {pack.items.length === 0 ? (
            <li className="py-4 text-[var(--color-text-secondary)]">No clips yet.</li>
          ) : null}
        </ul>
      </section>

      <section className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">Assign</h2>
        <div className="mt-3 grid max-w-xl gap-3 sm:grid-cols-2">
          <label className="text-sm">
            <span className="mb-1 block text-[var(--color-text-secondary)]">Section</span>
            <select
              className="w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm"
              value={sectionId}
              onChange={e => {
                setSectionId(e.target.value);
                if (e.target.value) setGradeLabel('');
              }}>
              <option value="">School-wide (or use grade)</option>
              {sections.map(s => (
                <option key={s.id} value={s.id}>
                  {s.label ?? s.id}
                </option>
              ))}
            </select>
          </label>
          <Input
            label="Or grade label"
            value={gradeLabel}
            onChange={e => {
              setGradeLabel(e.target.value);
              if (e.target.value) setSectionId('');
            }}
            placeholder="e.g. Grade 5"
          />
          <label className="text-sm">
            <span className="mb-1 block text-[var(--color-text-secondary)]">Surface</span>
            <select
              className="w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm"
              value={surface}
              onChange={e =>
                setSurface(e.target.value as 'learn' | 'spotlight' | 'both')
              }>
              <option value="both">Learn + Spotlight</option>
              <option value="learn">Learn only</option>
              <option value="spotlight">Spotlight only</option>
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button label="Assign" size="sm" onClick={() => void onAssign()} />
          <Button
            label="Preview student view"
            size="sm"
            variant="outline"
            onClick={() => void onPreview()}
          />
        </div>
        {pack.assignments.length > 0 ? (
          <ul className="mt-3 text-xs text-[var(--color-text-secondary)]">
            {pack.assignments.map(a => (
              <li key={a.id}>
                {a.classSectionId
                  ? `section ${a.classSectionId}`
                  : a.gradeLabel
                    ? `grade ${a.gradeLabel}`
                    : 'school-wide'}{' '}
                · {a.surface} · {a.active ? 'active' : 'off'}
              </li>
            ))}
          </ul>
        ) : null}
        {previewText ? (
          <pre className="mt-3 max-h-64 overflow-auto rounded-lg bg-black/[0.04] p-3 text-xs">
            {previewText}
          </pre>
        ) : null}
      </section>
    </>
  );
}
