'use client';

import { useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/Toast';
import {
  useAddAdminGamePackItemsMutation,
  useAdminGamePackQuery,
  usePublishAdminGamePackMutation,
} from '@/hooks/api/useGames';
import { ApiError } from '@/lib/api/client';
import { LoadingBlock } from '@/components/ui/Skeleton';

export function AdminGamePackScreen({ packId }: { packId: string }) {
  const { showToast } = useToast();
  const packQuery = useAdminGamePackQuery(packId);
  const addItems = useAddAdminGamePackItemsMutation(packId);
  const publish = usePublishAdminGamePackMutation(packId);
  const [wordPaste, setWordPaste] = useState('');
  const pack = packQuery.data;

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
      showToast({ title: `Added ${words.length} items` });
    } catch (err) {
      showToast({
        title: 'Add failed',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  if (!pack) {
    return <LoadingBlock />;
  }

  return (
    <>
      <AdminPageHeader
        title={pack.title}
        subtitle={`${pack.status} · ${pack.items.length} items`}
        actions={
          <Button
            label="Publish"
            size="sm"
            onClick={() =>
              void publish.mutateAsync().then(() =>
                showToast({ title: 'Published' }),
              )
            }
            disabled={pack.status === 'published'}
          />
        }
      />
      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <Textarea
          label="Bulk paste words / tips"
          value={wordPaste}
          onChange={e => setWordPaste(e.target.value)}
          rows={5}
        />
        <div className="mt-3">
          <Button label="Add words" size="sm" onClick={() => void onAddWords()} />
        </div>
      </section>
      <ul className="mt-6 max-h-96 divide-y overflow-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm">
        {pack.items.slice(0, 100).map(item => (
          <li key={item.id} className="px-4 py-2">
            {typeof item.payload.word === 'string'
              ? String(item.payload.word)
              : item.contentKey}
          </li>
        ))}
      </ul>
    </>
  );
}
