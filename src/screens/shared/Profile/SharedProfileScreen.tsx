'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { FormSection } from '@/components/admin/FormSection';
import { AdminPageHeader } from '@/components/layout/admin/AdminPageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { ApiError } from '@/lib/api/client';
import { changeStaffPassword, fetchSession } from '@/lib/api/auth';

const ROLE_LABELS: Record<string, string> = {
  platform_admin: 'Platform admin',
  school_admin: 'School admin',
  principal: 'Principal',
  teacher: 'Teacher',
  field: 'Field assessor',
};

/** K2 — User profile / change password (live session) */
export function SharedProfileScreen({ slug }: { slug: string }) {
  const { showToast } = useToast();
  const sessionQuery = useQuery({
    queryKey: ['auth', 'session', 'profile', slug],
    queryFn: fetchSession,
  });
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const changeMutation = useMutation({
    mutationFn: changeStaffPassword,
    onSuccess: () => {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast({
        title: 'Password updated',
        body: 'Use your new password the next time you sign in.',
      });
    },
    onError: err => {
      showToast({
        title: 'Could not update password',
        body: err instanceof ApiError ? err.message : 'Please try again.',
        variant: 'error',
      });
    },
  });

  const session = sessionQuery.data;
  const staff = session?.typ === 'staff' ? session.staff : null;
  const admin = session?.typ === 'platform_admin' ? session.admin : null;

  const name =
    (staff as { displayName?: string | null } | null)?.displayName ??
    (admin as { displayName?: string | null } | null)?.displayName ??
    '—';
  const email = staff?.email ?? admin?.email ?? '—';
  const roleKey = staff?.role ?? (admin ? 'platform_admin' : '');
  const role = ROLE_LABELS[roleKey] ?? (roleKey || '—');
  const schoolName = staff?.schoolName ?? (admin ? 'Edu Station platform' : '');

  const changePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast({ title: 'Missing fields', body: 'Fill in all password fields.', variant: 'error' });
      return;
    }
    if (newPassword.length < 8) {
      showToast({
        title: 'Password too short',
        body: 'Use at least 8 characters.',
        variant: 'error',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast({ title: 'Passwords do not match', variant: 'error' });
      return;
    }
    changeMutation.mutate({ currentPassword, newPassword });
  };

  return (
    <>
      <AdminPageHeader
        title="Profile"
        subtitle={sessionQuery.isLoading ? 'Loading…' : schoolName}
      />

      <FormSection title="Account" className="mb-6">
        {sessionQuery.isError ? (
          <p className="text-sm text-[var(--color-error)]">
            Could not load your account details. Refresh the page or sign in again.
          </p>
        ) : (
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--color-text-secondary)]">Name</dt>
              <dd>{sessionQuery.isLoading ? '…' : name}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--color-text-secondary)]">Email</dt>
              <dd className="break-all text-right">{sessionQuery.isLoading ? '…' : email}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--color-text-secondary)]">Role</dt>
              <dd>{sessionQuery.isLoading ? '…' : role}</dd>
            </div>
          </dl>
        )}
      </FormSection>

      {staff ? (
        <FormSection title="Change password">
          <div className="flex max-w-md flex-col gap-3">
            <Input
              label="Current password"
              type="password"
              value={currentPassword}
              onChange={e => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
            />
            <Input
              label="New password"
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              autoComplete="new-password"
              hint="At least 8 characters"
            />
            <Input
              label="Confirm new password"
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
            />
            <Button
              label="Update password"
              onClick={changePassword}
              loading={changeMutation.isPending}
            />
          </div>
        </FormSection>
      ) : null}
    </>
  );
}
