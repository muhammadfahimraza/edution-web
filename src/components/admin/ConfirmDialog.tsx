'use client';

import { AppIcon } from '@/components/ui/AppIcon';
import { Button } from '@/components/ui/Button';

export type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  /** Show trash icon in a red circle (delete-style confirms). */
  showTrashIcon?: boolean;
  /** Danger styling for destructive confirms (default true). */
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Centered confirm modal matching Academic Years delete pattern. */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  loading = false,
  showTrashIcon = false,
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={() => {
        if (!loading) onCancel();
      }}>
      <div
        className="w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center shadow-2xl"
        onClick={e => e.stopPropagation()}>
        {showTrashIcon ? (
          <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-[var(--color-error)]/10 text-[var(--color-error)]">
            <AppIcon name="trash" size={20} />
          </div>
        ) : null}
        <h2
          id="confirm-dialog-title"
          className={
            showTrashIcon
              ? 'mt-4 text-lg font-semibold text-[var(--color-text)]'
              : 'text-lg font-semibold text-[var(--color-text)]'
          }>
          {title}
        </h2>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">{description}</p>
        <div className="mt-6 flex justify-center gap-2">
          <Button
            label={cancelLabel}
            variant="ghost"
            size="sm"
            disabled={loading}
            onClick={onCancel}
          />
          <Button
            label={confirmLabel}
            size="sm"
            loading={loading}
            className={
              danger
                ? '!bg-[var(--color-error)] !text-white hover:!opacity-90'
                : undefined
            }
            onClick={onConfirm}
          />
        </div>
      </div>
    </div>
  );
}
