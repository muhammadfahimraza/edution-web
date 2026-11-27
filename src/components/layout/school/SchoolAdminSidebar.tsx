'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SignOutButton } from '@/components/auth/SignOutButton';
import { AppIcon } from '@/components/ui/AppIcon';
import { useAuthSession } from '@/hooks/api/useAuth';
import { cn } from '@/lib/utils';
import { schoolAdminBasePath } from '@/lib/schoolAdmin';
import type { IconName } from '@/lib/icons';
import type { SchoolBranding } from '@/mocks/schoolAdminG1G3.mock';
import { SchoolBrandMark } from './SchoolBrandMark';

type NavItem = { segment: string; label: string; icon: IconName; exact?: boolean };

const SETUP_ITEMS: NavItem[] = [
  { segment: '', label: 'Dashboard', icon: 'layoutDashboard', exact: true },
  { segment: '/branding', label: 'Branding', icon: 'palette' },
  { segment: '/academic-years', label: 'Academic years', icon: 'calendarDays' },
  { segment: '/settings', label: 'Settings', icon: 'settings' },
];

const REPORT_ITEMS: NavItem[] = [
  { segment: '/reports/homework', label: 'Homework', icon: 'fileText' },
  { segment: '/reports/engagement', label: 'Engagement', icon: 'trendingUp' },
  { segment: '/reports/leaderboards', label: 'Leaderboards', icon: 'trophy' },
  { segment: '/reports/visits', label: 'Visit assessments', icon: 'target' },
  { segment: '/reports/attendance', label: 'Attendance', icon: 'clipboardList' },
  { segment: '/reports/chat', label: 'Chat audit', icon: 'shield' },
  { segment: '/reports/export', label: 'Export center', icon: 'upload' },
];

const MANAGE_ITEMS: NavItem[] = [
  { segment: '/classes', label: 'Classes', icon: 'bookOpen' },
  { segment: '/teachers', label: 'Teachers', icon: 'graduationCap' },
  { segment: '/students', label: 'Students', icon: 'users' },
  { segment: '/import', label: 'CSV import', icon: 'download' },
  { segment: '/import-errors', label: 'Import errors', icon: 'alertTriangle' },
  { segment: '/parent-exceptions', label: 'Phone exceptions', icon: 'smartphone' },
  { segment: '/timetable', label: 'Timetable', icon: 'calendarRange' },
  { segment: '/games', label: 'Games', icon: 'gamepad2' },
  { segment: '/learn', label: 'Learn', icon: 'tv' },
  { segment: '/subscription', label: 'Subscription', icon: 'creditCard' },
];

export type SchoolAdminSidebarProps = {
  slug: string;
  branding: SchoolBranding;
};

function NavSection({
  title,
  items,
  base,
  pathname,
  primaryColor,
}: {
  title: string;
  items: NavItem[];
  base: string;
  pathname: string;
  primaryColor: string;
}) {
  return (
    <>
      <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-white/40">{title}</p>
      <ul className="flex flex-col gap-1">
        {items.map(item => {
          const href = item.segment ? `${base}${item.segment}` : base;
          const active = item.exact
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={item.segment || 'home'}>
              <Link
                href={href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  active ? 'text-white' : 'text-white/75 hover:bg-white/10 hover:text-white',
                )}
                style={active ? { backgroundColor: primaryColor } : undefined}>
                <AppIcon name={item.icon} size={18} className={active ? 'text-white' : 'text-white/75'} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function SchoolAdminSidebar({ slug, branding }: SchoolAdminSidebarProps) {
  const pathname = usePathname();
  const base = schoolAdminBasePath(slug);
  const sessionQuery = useAuthSession();
  const isPlatformAdmin = sessionQuery.data?.typ === 'platform_admin';
  const roleLabel = isPlatformAdmin
    ? 'Platform admin'
    : sessionQuery.data?.typ === 'staff'
      ? 'School admin'
      : 'School admin';

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col overflow-hidden border-r border-white/10 bg-[#1A1D21] text-white">
      <div className="shrink-0 border-b border-white/10 px-4 py-5">
        <Link href={base} className="flex items-center gap-3">
          <SchoolBrandMark
            displayName={branding.displayName}
            primaryColor={branding.primaryColor}
            logoUrl={branding.logoUrl}
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{branding.displayName.split(' ')[0]}</p>
            <p className="text-xs text-white/50">{roleLabel}</p>
          </div>
        </Link>
      </div>

      {isPlatformAdmin ? (
        <div className="shrink-0 border-b border-white/10 px-3 py-3">
          <Link
            href="/admin"
            className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white">
            <AppIcon name="layoutDashboard" size={18} className="text-white/75" />
            Back to platform admin
          </Link>
        </div>
      ) : null}

      <nav className="flex-1 overflow-y-auto px-2 py-4" aria-label="School admin">
        <NavSection title="Setup" items={SETUP_ITEMS} base={base} pathname={pathname} primaryColor={branding.primaryColor} />
        <div className="mt-6">
          <NavSection title="Reports" items={REPORT_ITEMS} base={base} pathname={pathname} primaryColor={branding.primaryColor} />
        </div>
        <div className="mt-6">
          <NavSection title="Manage" items={MANAGE_ITEMS} base={base} pathname={pathname} primaryColor={branding.primaryColor} />
        </div>
        <div className="mt-6">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-white/40">
            Support
          </p>
          <ul className="flex flex-col gap-1">
            <li>
              <Link
                href={`/s/${slug}/admin/tickets`}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  pathname.includes('/admin/tickets')
                    ? 'text-white'
                    : 'text-white/75 hover:bg-white/10 hover:text-white',
                )}
                style={
                  pathname.includes('/admin/tickets')
                    ? { backgroundColor: branding.primaryColor }
                    : undefined
                }>
                <AppIcon name="ticket" size={18} className="opacity-90" />
                Tickets
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      <div className="shrink-0 border-t border-white/10 p-4">
        <SignOutButton href={isPlatformAdmin ? '/admin/login' : '/login'} />
      </div>
    </aside>
  );
}
