'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { AuthShell } from '@/components/layout/AuthShell';
import { OtpInput } from '@/components/forms/OtpInput';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { staffPortalPath } from '@/lib/schoolPortal';
import { ApiError } from '@/lib/api/client';
import { mapStaffRoleToPortal } from '@/lib/auth-session';
import {
  useStaffOtpResendMutation,
  useStaffOtpVerifyMutation,
} from '@/hooks/api/useAuth';

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

/**
 * E5 — Staff OTP fallback
 */
export function StaffOtpScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const verifyMutation = useStaffOtpVerifyMutation();
  const resendMutation = useStaffOtpResendMutation();

  const email = searchParams.get('email') ?? '';
  const slug = searchParams.get('slug') ?? '';
  const initialRequestId = searchParams.get('requestId') ?? undefined;

  const [code, setCode] = useState('');
  const [requestId, setRequestId] = useState<string | undefined>(initialRequestId);
  const [error, setError] = useState<string | undefined>();
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (resendIn <= 0) {
      return;
    }
    const id = setInterval(() => setResendIn(s => s - 1), 1000);
    return () => clearInterval(id);
  }, [resendIn]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email) {
      showToast({
        title: 'Sign in failed',
        body: 'Missing email. Start again from staff login.',
        variant: 'error',
      });
      return;
    }
    if (code.length < OTP_LENGTH) {
      setError(`Enter the ${OTP_LENGTH}-digit code`);
      return;
    }

    setError(undefined);
    try {
      const result = await verifyMutation.mutateAsync({
        email,
        code,
        requestId,
      });
      showToast({
        title: 'Signed in',
        body: `Opening ${result.staff.role} portal for ${result.staff.schoolSlug}.`,
      });
      router.replace(
        staffPortalPath(
          result.staff.schoolSlug || slug,
          mapStaffRoleToPortal(result.staff.role),
        ),
      );
    } catch (err) {
      showToast({
        title: 'Verification failed',
        body: err instanceof ApiError ? err.message : 'Unable to verify code.',
        variant: 'error',
      });
    }
  };

  const handleResend = async () => {
    if (resendIn > 0 || !email) {
      return;
    }
    try {
      const result = await resendMutation.mutateAsync(email);
      setRequestId(result.requestId);
      setResendIn(RESEND_SECONDS);
      setCode('');
      setError(undefined);
      showToast({ title: 'Code resent', body: `A new code was sent to ${email}.` });
    } catch (err) {
      if (err instanceof ApiError) {
        showToast({ title: 'Resend failed', body: err.message, variant: 'error' });
      }
    }
  };

  return (
    <AuthShell
      title="Verify your sign-in"
      subtitle={email ? `Enter the code sent to ${email}` : 'Enter the verification code'}
      backHref="/login"
      backLabel="Change email">
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <OtpInput value={code} onChange={setCode} error={error} />
        <Button
          type="submit"
          label="Verify"
          fullWidth
          loading={verifyMutation.isPending}
        />
        <p className="text-center text-sm text-[var(--color-text-secondary)]">
          {resendIn > 0 ? (
            <>Resend code in {resendIn}s</>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={resendMutation.isPending}
              className="font-medium text-[var(--color-primary)] hover:underline">
              Resend code
            </button>
          )}
        </p>
        <p className="text-center text-sm">
          <Link href="/login" className="text-[var(--color-text-secondary)] hover:text-[var(--color-text)]">
            Back to password sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
