'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { staffPortalPath } from '@/lib/schoolPortal';
import { AuthShell } from '@/components/layout/AuthShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { ApiError } from '@/lib/api/client';
import { mapStaffRoleToPortal } from '@/lib/auth-session';
import { useStaffLoginMutation } from '@/hooks/api/useAuth';

function loginErrorBody(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return 'Unable to sign in. Check that the API is running.';
}

/**
 * E2 — School staff login
 */
export function StaffLoginScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const loginMutation = useStaffLoginMutation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [schoolSlug, setSchoolSlug] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!email.trim() || !password.trim()) {
      showToast({
        title: 'Missing details',
        body: 'Email and password are required',
        variant: 'error',
      });
      return;
    }

    try {
      const result = await loginMutation.mutateAsync({
        email: email.trim(),
        password,
        schoolSlug: schoolSlug.trim() || undefined,
        preferOtp: password === 'otp-demo!',
      });

      if (result.requiresOtp) {
        router.push(
          `/login/otp?email=${encodeURIComponent(result.email)}&slug=${encodeURIComponent(result.schoolSlug)}&requestId=${encodeURIComponent(result.requestId)}`,
        );
        return;
      }

      router.replace(
        staffPortalPath(
          result.staff.schoolSlug,
          mapStaffRoleToPortal(result.staff.role),
        ),
      );
    } catch (err) {
      setFormError(loginErrorBody(err));
      showToast({
        title: 'Sign in failed',
        body: loginErrorBody(err),
        variant: 'error',
      });
    }
  };

  return (
    <AuthShell
      title="Staff sign in"
      subtitle="Teachers, principals, and school administrators">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {formError ? (
          <div role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
            {formError}
          </div>
        ) : null}
        <Input
          label="Work email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="you@school.edu.pk"
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        <Input
          label="School slug (optional)"
          value={schoolSlug}
          onChange={e => setSchoolSlug(e.target.value)}
          placeholder="green-valley"
          hint="Required only if your email belongs to multiple schools"
        />
        <Button
          type="submit"
          label="Sign in"
          fullWidth
          loading={loginMutation.isPending}
        />
        <div className="flex flex-col gap-2 text-center text-sm">
          <Link href="/login/forgot" className="font-medium text-[var(--color-primary)] hover:underline">
            Forgot password?
          </Link>
          <Link href="/admin/login" className="text-[var(--color-text-secondary)] hover:text-[var(--color-text)]">
            Platform admin login →
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}
