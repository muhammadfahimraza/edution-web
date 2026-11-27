'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/Toast';
import {
  useAdminLearnVideosQuery,
  useSetAdminLearnVideoStatusMutation,
} from '@/hooks/api/useLearn';
import { ApiError } from '@/lib/api/client';
import type { LearnVideoQueueDto } from '@/lib/api/learn';
import { LoadingBlock } from '@/components/ui/Skeleton';

export type AdminVideoDetailScreenProps = {
  videoId: string;
};

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function statusVariant(status: LearnVideoQueueDto['status']) {
  switch (status) {
    case 'approved':
      return 'success' as const;
    case 'rejected':
      return 'error' as const;
    default:
      return 'warning' as const;
  }
}

/**
 * F7 — Video detail: HTML5 player, metadata, approve / reject
 */
export function AdminVideoDetailScreen({ videoId }: AdminVideoDetailScreenProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const videosQuery = useAdminLearnVideosQuery();
  const setStatus = useSetAdminLearnVideoStatusMutation();
  const [rejectReason, setRejectReason] = useState('');
  const [editNote, setEditNote] = useState('');

  const video = useMemo(
    () => (videosQuery.data ?? []).find(v => v.id === videoId),
    [videosQuery.data, videoId],
  );

  if (videosQuery.isLoading) {
    return <LoadingBlock />;
  }

  if (!video) {
    return (
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
        <p className="text-lg font-semibold">Video not found</p>
        <Link href="/admin/videos" className="mt-4 inline-block text-[var(--color-primary)]">
          ← Back to queue
        </Link>
      </div>
    );
  }

  const status = video.status;
  const videoUrl = video.storageKey.startsWith('http')
    ? video.storageKey
    : undefined;
  const canModerate =
    status === 'pending_review' || status === 'draft' || status === 'rejected';

  const runAction = async (
    next: LearnVideoQueueDto['status'],
    title: string,
    body: string,
  ) => {
    try {
      await setStatus.mutateAsync({ videoId, status: next });
      showToast({ title, body });
      router.push('/admin/videos');
    } catch (err) {
      showToast({
        title: 'Action failed',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  return (
    <>
      <AdminPageHeader
        title={video.title}
        subtitle={`${video.topic.subject.label} · ${video.creator?.displayName ?? video.creatorName}`}
        actions={
          <Link href="/admin/videos">
            <Button label="← Queue" variant="outline" size="sm" />
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="aspect-video overflow-hidden rounded-xl border border-[var(--color-border)] bg-black">
            {videoUrl ? (
              <video
                key={videoUrl}
                src={videoUrl}
                controls
                playsInline
                className="h-full w-full">
                Your browser does not support video playback.
              </video>
            ) : (
              <div className="flex h-full items-center justify-center p-6 text-sm text-white/80">
                Preview unavailable (storage key is not a direct URL).
              </div>
            )}
          </div>

          {canModerate ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                label="Approve"
                size="sm"
                disabled={setStatus.isPending}
                onClick={() =>
                  void runAction(
                    'approved',
                    'Approved',
                    'Video is live in the Learn catalog.',
                  )
                }
              />
              <Button
                label="Reject"
                size="sm"
                variant="outline"
                disabled={setStatus.isPending}
                onClick={() =>
                  void runAction(
                    'rejected',
                    'Rejected',
                    rejectReason || 'Marked rejected',
                  )
                }
              />
              <Button
                label="Request edits"
                size="sm"
                variant="secondary"
                disabled={setStatus.isPending}
                onClick={() =>
                  void runAction(
                    'draft',
                    'Sent back to draft',
                    editNote || 'Please revise and resubmit',
                  )
                }
              />
            </div>
          ) : null}
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-semibold">Status</span>
              <Badge label={status} variant={statusVariant(status)} />
            </div>
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-[var(--color-text-secondary)]">Topic</dt>
                <dd>
                  {video.topic.subject.label} · {video.topic.title}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-secondary)]">Duration</dt>
                <dd>{formatDuration(video.durationSec)}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-text-secondary)]">Points</dt>
                <dd>{video.pointsReward}</dd>
              </div>
            </dl>
            <p className="mt-3 text-sm text-[var(--color-text-secondary)]">
              {video.description}
            </p>
          </div>

          <Textarea
            label="Reject reason"
            value={rejectReason}
            onChange={e => setRejectReason(e.target.value)}
            rows={3}
          />
          <Textarea
            label="Edit note"
            value={editNote}
            onChange={e => setEditNote(e.target.value)}
            rows={3}
          />
        </aside>
      </div>
    </>
  );
}
