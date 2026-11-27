'use client';

import { useEffect, useState } from 'react';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import {
  useChatPolicyQuery,
  useUpdateChatPolicyMutation,
} from '@/hooks/api/useChat';
import { ApiError } from '@/lib/api/client';
import type { ChatPolicyDto } from '@/lib/api/chat';
import {
  chatPolicyLabels,
  timezoneOptions,
  type ChatPolicySettings,
} from '@/mocks/schoolAdminG4G12.mock';
import { LoadingBlock } from '@/components/ui/Skeleton';

/** G12 — School settings (chat policy live; timezone local until school settings API) */
export function SchoolAdminSettingsScreen({ slug }: { slug: string }) {
  const { showToast } = useToast();
  const policyQuery = useChatPolicyQuery(slug);
  const updateMutation = useUpdateChatPolicyMutation(slug);
  const [timezone, setTimezone] = useState('Asia/Karachi');
  const [chat, setChat] = useState<ChatPolicySettings | null>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (policyQuery.data) {
      setChat(policyQuery.data);
      setDirty(false);
    }
  }, [policyQuery.data]);

  useEffect(() => {
    if (policyQuery.error instanceof ApiError) {
      showToast({
        title: 'Could not load chat policy',
        body: policyQuery.error.message,
        variant: 'error',
      });
    }
  }, [policyQuery.error, showToast]);

  const toggleChat = (key: keyof ChatPolicySettings) => {
    setChat(prev => (prev ? { ...prev, [key]: !prev[key] } : prev));
    setDirty(true);
  };

  const save = async () => {
    if (!chat) return;
    try {
      await updateMutation.mutateAsync(chat as ChatPolicyDto);
      setDirty(false);
      showToast({
        title: 'Settings saved',
        body: 'Chat policies updated for this school.',
      });
    } catch (err) {
      showToast({
        title: 'Could not save settings',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  return (
    <>
      <AdminPageHeader
        title="School settings"
        subtitle="Timezone and chat policy"
        actions={
          <Button
            label={updateMutation.isPending ? 'Saving…' : dirty ? 'Save' : 'Saved'}
            size="sm"
            onClick={() => void save()}
            disabled={!dirty || updateMutation.isPending || !chat}
          />
        }
      />

      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">Timezone</h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Used for homework due dates and announcements (local preference for now)
        </p>
        <select
          value={timezone}
          onChange={e => setTimezone(e.target.value)}
          className="mt-3 w-full max-w-xs rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm">
          {timezoneOptions.map(tz => (
            <option key={tz} value={tz}>
              {tz}
            </option>
          ))}
        </select>
      </section>

      <section className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-sm font-semibold">Chat policies</h2>
        {policyQuery.isLoading || !chat ? (
          <LoadingBlock />
        ) : (
          <ul className="mt-4 flex flex-col divide-y divide-[var(--color-border)]">
            {(Object.keys(chatPolicyLabels) as (keyof ChatPolicySettings)[]).map(key => {
              const meta = chatPolicyLabels[key];
              const on = chat[key];
              return (
                <li
                  key={key}
                  className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div>
                    <p className="font-medium text-sm">{meta.label}</p>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      {meta.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    onClick={() => toggleChat(key)}
                    className={
                      on
                        ? 'inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-[var(--color-primary)] px-0.5'
                        : 'inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-[var(--color-border)] px-0.5'
                    }>
                    <span
                      className={
                        on
                          ? 'h-5 w-5 translate-x-5 rounded-full bg-white shadow'
                          : 'h-5 w-5 rounded-full bg-white shadow'
                      }
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
