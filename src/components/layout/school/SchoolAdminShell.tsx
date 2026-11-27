'use client';

import { PortalShell } from '@/components/layout/PortalShell';
import { useAuthSession } from '@/hooks/api/useAuth';
import { SchoolAdminSidebar } from './SchoolAdminSidebar';
import { SchoolBrandingHeader } from './SchoolBrandingHeader';
import type { SchoolBranding } from '@/mocks/schoolAdminG1G3.mock';
import { useSchoolBranding } from './useSchoolBranding';

export type SchoolAdminShellProps = {
  slug: string;
  branding: SchoolBranding;
  children: React.ReactNode;
};

export function SchoolAdminShell({ slug, branding: initialBranding, children }: SchoolAdminShellProps) {
  const { branding, brandStyle } = useSchoolBranding(slug, initialBranding);
  const sessionQuery = useAuthSession();
  const isPlatformAdmin = sessionQuery.data?.typ === 'platform_admin';
  const roleLabel = isPlatformAdmin
    ? 'Platform admin'
    : 'School admin';
  const userEmail =
    sessionQuery.data?.typ === 'platform_admin'
      ? sessionQuery.data.admin.email
      : sessionQuery.data?.typ === 'staff'
        ? sessionQuery.data.staff.email
        : undefined;

  return (
    <PortalShell
      style={brandStyle}
      sidebar={<SchoolAdminSidebar slug={slug} branding={branding} />}
      header={
        <SchoolBrandingHeader
          branding={branding}
          slug={slug}
          portal="admin"
          roleLabel={roleLabel}
          userEmail={userEmail}
        />
      }>
      {children}
    </PortalShell>
  );
}
