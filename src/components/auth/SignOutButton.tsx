'use client';

import { useRouter } from 'next/navigation';
import { useLogoutMutation } from '@/hooks/api/useAuth';
import { cn } from '@/lib/utils';

type SignOutButtonProps = {
  href?: string;
  className?: string;
  label?: string;
};

export function SignOutButton({
  href = '/login',
  className,
  label = '← Sign out',
}: SignOutButtonProps) {
  const router = useRouter();
  const logoutMutation = useLogoutMutation();

  return (
    <button
      type="button"
      disabled={logoutMutation.isPending}
      onClick={async () => {
        try {
          await logoutMutation.mutateAsync();
        } finally {
          router.replace(href);
        }
      }}
      className={cn(
        'text-sm text-white/60 hover:text-white disabled:opacity-60',
        className,
      )}>
      {logoutMutation.isPending ? 'Signing out…' : label}
    </button>
  );
}
