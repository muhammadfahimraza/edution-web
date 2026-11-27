'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { useAuthSession } from '@/hooks/api/useAuth';
import {
  useCreateSchoolLearnPackMutation,
  useSchoolLearnPacksQuery,
} from '@/hooks/api/useLearn';
import { ApiError } from '@/lib/api/client';
import { schoolTeacherBasePath } from '@/lib/schoolPortal';

export function TeacherLearnScreen({ slug }: { slug: string }) {
  const { showToast } = useToast();
  const sessionQuery = useAuthSession();
  const packsQuery = useSchoolLearnPacksQuery(slug);
  const createPack = useCreateSchoolLearnPackMutation(slug);
  const [title, setTitle] = useState('');
  const base = schoolTeacherBasePath(slug);
  const staffId =
    sessionQuery.data?.typ === 'staff' ? sessionQuery.data.staff.id : null;
  const packs = (packsQuery.data ?? []).filter(
    p =>
      p.scope === 'school' &&
      (!staffId || p.createdByStaffId === staffId),
  );

  const onCreate = async () => {
    if (!title.trim()) return;
    try {
      const pack = await createPack.mutateAsync({ title: title.trim() });
      window.location.href = `${base}/learn/${pack.id}`;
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
        title="Learn picks"
        subtitle="Curate YouTube videos for your assigned classes"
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
                  {p.status} · {p._count?.items ?? 0} clips
                </span>
              </span>
              <span>Edit →</span>
            </Link>
          </li>
        ))}
        {packs.length === 0 ? (
          <li className="px-4 py-6 text-sm text-[var(--color-text-secondary)]">
            No packs yet. Students still get platform Learn + Spotlight.
          </li>
        ) : null}
      </ul>
    </>
  );
}
