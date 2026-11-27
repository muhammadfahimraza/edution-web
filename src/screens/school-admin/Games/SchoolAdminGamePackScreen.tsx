'use client';

import { useMemo, useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/Toast';
import {
  useAddSchoolGamePackItemsMutation,
  useAssignSchoolGamePackMutation,
  usePreviewSchoolGameMutation,
  usePublishSchoolGamePackMutation,
  useSchoolGamePackQuery,
} from '@/hooks/api/useGames';
import { useTeacherClassesQuery } from '@/hooks/api/useTeacher';
import { ApiError } from '@/lib/api/client';
import type { GameContentKind } from '@/lib/api/games';
import { LoadingBlock } from '@/components/ui/Skeleton';

function inferKind(gameSlugs: string[]): GameContentKind {
  const slug = gameSlugs[0] ?? '';
  if (slug.includes('math') || slug.includes('science-buzz') || slug.includes('vocab') || slug.includes('ict')) {
    return 'quiz_mcq';
  }
  if (slug.includes('memory')) return 'memory_pair';
  return 'word';
}

export function SchoolAdminGamePackScreen({
  slug,
  packId,
}: {
  slug: string;
  packId: string;
}) {
  const { showToast } = useToast();
  const packQuery = useSchoolGamePackQuery(slug, packId);
  const classesQuery = useTeacherClassesQuery(slug);
  const addItems = useAddSchoolGamePackItemsMutation(slug, packId);
  const publish = usePublishSchoolGamePackMutation(slug, packId);
  const assign = useAssignSchoolGamePackMutation(slug, packId);
  const preview = usePreviewSchoolGameMutation(slug);

  const [wordPaste, setWordPaste] = useState('');
  const [prompt, setPrompt] = useState('');
  const [options, setOptions] = useState('A\nB\nC\nD');
  const [correctIndex, setCorrectIndex] = useState(0);
  const [sectionId, setSectionId] = useState('');
  const [gradeLabel, setGradeLabel] = useState('');
  const [previewText, setPreviewText] = useState('');

  const pack = packQuery.data;
  const kind = useMemo(
    () => (pack ? inferKind(pack.gameSlugs) : 'word'),
    [pack],
  );

  const onAddWords = async () => {
    const words = wordPaste
      .split(/[\n,]+/)
      .map(w => w.trim())
      .filter(Boolean);
    if (!words.length) return;
    try {
      await addItems.mutateAsync(
        words.map(word => ({
          contentKind: 'word' as const,
          payload: { word: word.toUpperCase() },
        })),
      );
      setWordPaste('');
      showToast({ title: `Added ${words.length} words` });
    } catch (err) {
      showToast({
        title: 'Could not add words',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  const onAddMcq = async () => {
    const opts = options
      .split('\n')
      .map(o => o.trim())
      .filter(Boolean);
    if (!prompt.trim() || opts.length < 2) return;
    try {
      await addItems.mutateAsync([
        {
          contentKind: 'quiz_mcq',
          payload: { prompt: prompt.trim(), options: opts, correctIndex },
        },
      ]);
      setPrompt('');
      showToast({ title: 'Question added' });
    } catch (err) {
      showToast({
        title: 'Could not add question',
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
    if (!pack?.gameSlugs[0]) return;
    try {
      const res = await preview.mutateAsync({
        gameSlug: pack.gameSlugs[0],
        classSectionId: sectionId || undefined,
        gradeLabel: gradeLabel || undefined,
        difficulty: 'medium',
      });
      setPreviewText(JSON.stringify(res.items.slice(0, 8), null, 2));
    } catch (err) {
      showToast({
        title: 'Preview failed',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  if (packQuery.isLoading || !pack) {
    return <LoadingBlock />;
  }

  return (
    <>
      <AdminPageHeader
        title={pack.title}
        subtitle={`${pack.status} · ${pack.gameSlugs.join(', ')} · ${pack.items.length} items`}
        actions={
          <Button
            label={publish.isPending ? 'Publishing…' : 'Publish'}
            size="sm"
            onClick={() => void onPublish()}
            disabled={publish.isPending || pack.status === 'published'}
          />
        }
      />

      {kind === 'quiz_mcq' ? (
        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <h2 className="text-sm font-semibold">Add MCQ</h2>
          <div className="mt-3 space-y-3">
            <Input label="Prompt" value={prompt} onChange={e => setPrompt(e.target.value)} />
            <Textarea
              label="Options (one per line)"
              value={options}
              onChange={e => setOptions(e.target.value)}
              rows={4}
            />
            <Input
              label="Correct index (0-based)"
              type="number"
              value={String(correctIndex)}
              onChange={e => setCorrectIndex(Number(e.target.value) || 0)}
            />
            <Button label="Add question" size="sm" onClick={() => void onAddMcq()} />
          </div>
        </section>
      ) : (
        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <h2 className="text-sm font-semibold">Bulk paste words</h2>
          <Textarea
            className="mt-3"
            label="Words (comma or newline separated)"
            value={wordPaste}
            onChange={e => setWordPaste(e.target.value)}
            rows={5}
            placeholder="FRACTION, DECIMAL, NUMERATOR"
          />
          <div className="mt-3">
            <Button label="Add words" size="sm" onClick={() => void onAddWords()} />
          </div>
        </section>
      )}

      <section className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">Assign</h2>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="text-sm">
            <span className="mb-1 block text-[var(--color-text-secondary)]">Class section</span>
            <select
              className="rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm"
              value={sectionId}
              onChange={e => setSectionId(e.target.value)}>
              <option value="">School-wide / none</option>
              {(classesQuery.data?.classes ?? []).map(c => (
                <option key={c.id} value={c.id}>
                  {c.label ?? c.id}
                </option>
              ))}
            </select>
          </label>
          <Input
            label="Or grade label"
            value={gradeLabel}
            onChange={e => setGradeLabel(e.target.value)}
            placeholder="5"
          />
          <Button label="Assign" size="sm" onClick={() => void onAssign()} />
          <Button label="Preview" size="sm" variant="secondary" onClick={() => void onPreview()} />
        </div>
        {previewText ? (
          <pre className="mt-4 max-h-64 overflow-auto rounded-lg bg-black/[0.03] p-3 text-xs">
            {previewText}
          </pre>
        ) : null}
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold">Items ({pack.items.length})</h2>
        <ul className="max-h-96 divide-y divide-[var(--color-border)] overflow-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm">
          {pack.items.slice(0, 100).map(item => (
            <li key={item.id} className="px-4 py-2">
              <span className="font-mono text-xs text-[var(--color-text-secondary)]">
                {item.contentKind}
              </span>{' '}
              {typeof item.payload.word === 'string'
                ? String(item.payload.word)
                : typeof item.payload.prompt === 'string'
                  ? String(item.payload.prompt)
                  : item.contentKey}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
