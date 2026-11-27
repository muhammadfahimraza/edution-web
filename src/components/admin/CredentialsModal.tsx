'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';

export type CredentialsModalProps = {
  open: boolean;
  email: string;
  temporaryPassword: string;
  title?: string;
  onClose: () => void;
};

/** Shows email + temporary password after teacher invite/reinvite. */
export function CredentialsModal({
  open,
  email,
  temporaryPassword,
  title = 'Teacher credentials',
  onClose,
}: CredentialsModalProps) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const copyPassword = async () => {
    try {
      await navigator.clipboard.writeText(temporaryPassword);
      setCopied(true);
      showToast({ title: 'Password copied' });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast({
        title: 'Could not copy',
        body: 'Select and copy the password manually.',
        variant: 'error',
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="credentials-modal-title"
      onClick={onClose}>
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-2xl"
        onClick={e => e.stopPropagation()}>
        <h2
          id="credentials-modal-title"
          className="text-lg font-semibold text-[var(--color-text)]">
          {title}
        </h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          An invite email was sent. Share these credentials if needed.
        </p>
        <div className="mt-4 flex flex-col gap-3">
          <Input label="Email" value={email} readOnly />
          <div className="flex flex-col gap-1.5">
            <Input
              label="Temporary password"
              value={temporaryPassword}
              readOnly
            />
            <Button
              label={copied ? 'Copied' : 'Copy password'}
              size="sm"
              variant="outline"
              onClick={() => {
                void copyPassword();
              }}
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <Button label="Done" size="sm" onClick={onClose} />
        </div>
      </div>
    </div>
  );
}
