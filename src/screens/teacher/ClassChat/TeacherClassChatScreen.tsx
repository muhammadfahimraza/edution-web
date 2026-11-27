'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChatBubble } from '@/components/chat/ChatBubble';
import { ChatComposer } from '@/components/chat/ChatComposer';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { useToast } from '@/components/ui/Toast';
import {
  useChatChannelsQuery,
  useChatMessagesQuery,
  usePostChatMessageMutation,
} from '@/hooks/api/useChat';
import { ApiError } from '@/lib/api/client';
import { markChatChannelRead, type ChatMessageDto } from '@/lib/api/chat';
import { useChatChannelSocket } from '@/lib/chat/useChatChannelSocket';
import type { ChatAttachment } from '@/lib/chat/types';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query/keys';

export function TeacherClassChatScreen({ slug }: { slug: string }) {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const channelsQuery = useChatChannelsQuery(Boolean(slug));
  const classChannels = useMemo(
    () =>
      (channelsQuery.data?.channels ?? []).filter(c => c.kind === 'class_section'),
    [channelsQuery.data?.channels],
  );

  const [channelId, setChannelId] = useState<string | null>(null);
  const [typingLabel, setTypingLabel] = useState<string | null>(null);
  const markReadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!channelId && classChannels[0]) {
      setChannelId(classChannels[0].id);
    }
  }, [classChannels, channelId]);

  const messagesQuery = useChatMessagesQuery(channelId);
  const postMutation = usePostChatMessageMutation(channelId);

  const [liveMessages, setLiveMessages] = useState<ChatMessageDto[]>([]);

  useEffect(() => {
    setLiveMessages(messagesQuery.data?.messages ?? []);
  }, [messagesQuery.data?.messages, channelId]);

  const scheduleMarkRead = (id: string) => {
    if (markReadTimer.current) clearTimeout(markReadTimer.current);
    markReadTimer.current = setTimeout(() => {
      void markChatChannelRead(id).then(() => {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.chat.channels(),
        });
      });
    }, 500);
  };

  useEffect(() => {
    return () => {
      if (markReadTimer.current) clearTimeout(markReadTimer.current);
    };
  }, []);

  const { notifyTyping } = useChatChannelSocket(
    channelId,
    message => {
      setLiveMessages(prev => {
        if (prev.some(m => m.id === message.id)) return prev;
        return [...prev, message];
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.chat.channels(),
      });
      if (channelId) scheduleMarkRead(channelId);
    },
    state => {
      setTypingLabel(state ? `${state.actorName} is typing…` : null);
    },
  );

  useEffect(() => {
    const err = channelsQuery.error ?? messagesQuery.error;
    if (err instanceof ApiError) {
      showToast({
        title: 'Could not load class chat',
        body: err.message,
        variant: 'error',
      });
    }
  }, [channelsQuery.error, messagesQuery.error, showToast]);

  const active = classChannels.find(c => c.id === channelId) ?? null;

  const sendMessage = async (body: string, attachment?: ChatAttachment) => {
    if (!channelId) return;
    try {
      let file = attachment?.file;
      if (!file && attachment?.previewUrl?.startsWith('data:') && attachment.name) {
        const res = await fetch(attachment.previewUrl);
        const blob = await res.blob();
        file = new File([blob], attachment.name, {
          type: attachment.mimeType || blob.type || 'application/octet-stream',
        });
      }
      const trimmed = body.trim();
      const text =
        attachment && trimmed === attachment.name ? undefined : trimmed || undefined;
      const created = await postMutation.mutateAsync({ text, file });
      setLiveMessages(prev =>
        prev.some(m => m.id === created.id)
          ? prev.map(m => (m.id === created.id ? created : m))
          : [...prev, created],
      );
    } catch (err) {
      showToast({
        title: 'Could not send message',
        body: err instanceof ApiError ? err.message : 'Try again',
        variant: 'error',
      });
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Class chat"
        subtitle="Live channel for class discussion"
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {classChannels.map(c => (
          <button
            key={c.id}
            type="button"
            onClick={() => setChannelId(c.id)}
            className={
              channelId === c.id
                ? 'rounded-full bg-[var(--color-primary)] px-4 py-1.5 text-sm font-semibold text-white'
                : 'rounded-full border border-[var(--color-border)] bg-white px-4 py-1.5 text-sm font-medium text-[var(--color-text-secondary)]'
            }>
            {c.classLabel}
            {c.unreadCount > 0 ? (
              <span className="ml-2 inline-flex min-w-5 items-center justify-center rounded-full bg-white/20 px-1.5 text-[10px]">
                {c.unreadCount}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <div className="flex min-h-[min(520px,70vh)] flex-1 flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-background)]">
        <header className="border-b border-[var(--color-border)] bg-white px-4 py-3">
          <p className="font-semibold">{active?.title ?? 'Class chat'}</p>
          <p className="text-xs text-[var(--color-text-secondary)]">
            {typingLabel
              ? typingLabel
              : messagesQuery.isLoading
                ? 'Loading…'
                : `${liveMessages.length} messages`}
          </p>
        </header>
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
          {liveMessages.map(m => (
            <ChatBubble
              key={m.id}
              body={m.body || m.text || m.media?.label || ''}
              senderName={m.senderName}
              time={m.time}
              isOwn={m.isOwn}
              attachment={
                m.attachment
                  ? {
                      name: m.attachment.name,
                      previewUrl: m.attachment.previewUrl ?? m.attachment.uri,
                      mimeType: m.attachment.mimeType,
                    }
                  : undefined
              }
            />
          ))}
          {!messagesQuery.isLoading && liveMessages.length === 0 ? (
            <p className="text-sm text-[var(--color-text-secondary)]">
              No messages yet. Say hello to your class.
            </p>
          ) : null}
        </div>
        <ChatComposer
          onSend={(body, attachment) => {
            void sendMessage(body, attachment);
          }}
          onTyping={notifyTyping}
          disabled={!active?.canSend}
          disabledReason={
            active && !active.canSend
              ? 'Sending is disabled for this channel by school policy.'
              : undefined
          }
          placeholder={
            active
              ? `Message ${active.classLabel}…`
              : 'Select a class to message…'
          }
        />
      </div>
    </>
  );
}
