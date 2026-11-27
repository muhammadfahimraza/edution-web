'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { AuthShell } from '@/components/layout/AuthShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { ApiError } from '@/lib/api/client';
import { useAdminLoginMutation } from '@/hooks/api/useAuth';

/**
 * E3 — Platform super-admin login (stricter/darker header)
 */
export function AdminLoginScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const loginMutation = useAdminLoginMutation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      showToast({
        title: 'Missing details',
        body: 'Email and password are required',
        variant: 'error',
      });
      return;
    }

    try {
      await loginMutation.mutateAsync({
        email: email.trim(),
        password,
      });
      router.replace('/admin');
    } catch (err) {
      showToast({
        title: 'Sign in failed',
        body:
          err instanceof ApiError
            ? err.message
            : 'Unable to sign in. Check that the API is running.',
        variant: 'error',
      });
    }
  };

  return (
    <AuthShell
      variant="admin"
      title="Platform admin"
      subtitle="Edu Station internal access only">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Admin email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="admin@edustation.pk"
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        <Button
          type="submit"
          label="Sign in to admin"
          fullWidth
          loading={loginMutation.isPending}
        />
        <p className="text-center text-sm text-[var(--color-text-secondary)]">
          <Link href="/login" className="font-medium text-[var(--color-primary)] hover:underline">
            ← School staff login
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
