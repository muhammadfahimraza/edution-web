import { notFound } from 'next/navigation';
import { SchoolAdminShell } from '@/components/layout/school/SchoolAdminShell';
import { fetchPublicSchoolBranding } from '@/lib/api/school-branding.server';

export default async function SchoolAdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const branding = await fetchPublicSchoolBranding(slug);
  if (!branding) {
    notFound();
  }

  return (
    <SchoolAdminShell
      slug={slug}
      branding={{
        displayName: branding.displayName,
        primaryColor: branding.primaryColor,
        logoUrl: branding.logoUrl,
      }}>
      {children}
    </SchoolAdminShell>
  );
}
