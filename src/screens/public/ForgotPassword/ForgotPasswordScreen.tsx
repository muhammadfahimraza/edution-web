'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { AuthShell } from '@/components/layout/AuthShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toast';
import { ApiError } from '@/lib/api/client';
import {
  useForgotStaffPasswordMutation,
  useResetStaffPasswordMutation,
} from '@/hooks/api/useAuth';

/**
 * E4 — Forgot password (request code + reset)
 */
export function ForgotPasswordScreen() {
  const { showToast } = useToast();
  const forgotMutation = useForgotStaffPasswordMutation();
  const resetMutation = useResetStaffPasswordMutation();

  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');

  const handleRequest = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid work email');
      return;
    }
    setError(undefined);
    try {
      const result = await forgotMutation.mutateAsync(email.trim());
      setStep('reset');
      showToast({
        title: 'Check your email',
        body: result.message,
      });
    } catch (err) {
      showToast({
        title: 'Request failed',
        body: err instanceof ApiError ? err.message : 'Unable to send reset code',
        variant: 'error',
      });
    }
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    if (code.trim().length !== 6) {
      setError('Enter the 6-digit code from your email');
      return;
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setError(undefined);
    try {
      await resetMutation.mutateAsync({
        email: email.trim(),
        code: code.trim(),
        newPassword,
      });
      setStep('done');
      showToast({ title: 'Password updated', body: 'You can sign in with your new password.' });
    } catch (err) {
      showToast({
        title: 'Reset failed',
        body: err instanceof ApiError ? err.message : 'Unable to reset password',
        variant: 'error',
      });
    }
  };

  return (
    <AuthShell
      title="Reset password"
      subtitle="We will email a reset code to your work address"
      backHref="/login"
      backLabel="Back to sign in">
      {step === 'done' ? (
        <Card padded className="flex flex-col gap-4 border-[var(--color-primary)] bg-[var(--color-primary-light)]">
          <p className="font-medium text-[var(--color-primary-dark)]">Password updated</p>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Your password for <strong>{email}</strong> has been changed.
          </p>
          <Link href="/login">
            <Button label="Return to sign in" variant="outline" fullWidth />
          </Link>
        </Card>
      ) : step === 'reset' ? (
        <form onSubmit={handleReset} className="flex flex-col gap-4">
          <Input
            label="Reset code"
            value={code}
            onChange={e => setCode(e.target.value)}
            placeholder="6-digit code"
            error={error}
          />
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={e => {
              setNewPassword(e.target.value);
              if (error) setError(undefined);
            }}
          />
          <Button
            type="submit"
            label="Update password"
            fullWidth
            loading={resetMutation.isPending}
          />
        </form>
      ) : (
        <form onSubmit={handleRequest} className="flex flex-col gap-4">
          <Input
            label="Work email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@school.edu.pk"
            error={error}
          />
          <Button
            type="submit"
            label="Send reset code"
            fullWidth
            loading={forgotMutation.isPending}
          />
        </form>
      )}
    </AuthShell>
  );
}
