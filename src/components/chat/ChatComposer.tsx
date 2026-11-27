'use client';

import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { AppIcon } from '@/components/ui/AppIcon';
import { cn } from '@/lib/utils';
import type { ChatAttachment } from '@/lib/chat/types';
import { readFileAsDataUrl } from '@/lib/files/readImagePreview';

export type ChatComposerProps = {
  onSend: (message: string, attachment?: ChatAttachment) => void;
  onTyping?: () => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  disabledReason?: string;
};

export function ChatComposer({
  onSend,
  onTyping,
  placeholder = 'Type a message…',
  className,
  disabled = false,
  disabledReason,
}: ChatComposerProps) {
  const [text, setText] = useState('');
  const [pendingAttachment, setPendingAttachment] = useState<ChatAttachment | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (disabled) return;
    const trimmed = text.trim();
    if (!trimmed && !pendingAttachment) {
      return;
    }
    onSend(trimmed || pendingAttachment?.name || 'Attachment', pendingAttachment ?? undefined);
    setText('');
    setPendingAttachment(null);
  };

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    const previewUrl = file.type.startsWith('image/') ? await readFileAsDataUrl(file) : undefined;
    setPendingAttachment({
      name: file.name,
      previewUrl,
      mimeType: file.type,
      file,
    });
    e.target.value = '';
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'flex flex-col gap-2 border-t border-[var(--color-border)] bg-white p-3',
        className,
      )}>
      {disabled && disabledReason ? (
        <p className="text-xs text-[var(--color-text-secondary)]">{disabledReason}</p>
      ) : null}
      {pendingAttachment ? (
        <div className="flex items-center gap-2 rounded-lg bg-[var(--color-background)] px-3 py-2 text-xs">
          {pendingAttachment.previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={pendingAttachment.previewUrl} alt="" className="size-10 rounded object-cover" />
          ) : (
            <AppIcon name="paperclip" size={16} />
          )}
          <span className="flex-1 truncate">{pendingAttachment.name}</span>
          <button
            type="button"
            className="text-[var(--color-error)] hover:underline"
            onClick={() => setPendingAttachment(null)}
            disabled={disabled}>
            Remove
          </button>
        </div>
      ) : null}
      <div className="flex gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/*,.pdf"
          className="hidden"
          onChange={e => void handleFile(e)}
          disabled={disabled}
        />
        <button
          type="button"
          aria-label="Attach file"
          disabled={disabled}
          onClick={() => fileRef.current?.click()}
          className="inline-flex size-10 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] disabled:opacity-50">
          <AppIcon name="paperclip" size={18} />
        </button>
        <input
          value={text}
          disabled={disabled}
          onChange={e => {
            setText(e.target.value);
            onTyping?.();
          }}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--color-primary)] disabled:opacity-50"
        />
        <Button type="submit" label="Send" size="sm" disabled={disabled} />
      </div>
    </form>
  );
}
