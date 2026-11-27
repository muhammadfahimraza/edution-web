'use client';

import { DemoSessionProvider } from '@/lib/demo-session/DemoSessionProvider';
import { ToastProvider } from '@/components/ui/Toast';
import { QueryProvider } from '@/components/providers/QueryProvider';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <ToastProvider>
        <DemoSessionProvider>{children}</DemoSessionProvider>
      </ToastProvider>
    </QueryProvider>
  );
}
