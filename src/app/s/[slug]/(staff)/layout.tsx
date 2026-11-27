import { notFound } from 'next/navigation';
import { SharedStaffLayout } from '@/components/layout/school/SharedStaffLayout';
import { fetchPublicSchoolBranding } from '@/lib/api/school-branding.server';

export default async function SharedStaffRouteLayout({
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
    <SharedStaffLayout
      slug={slug}
      branding={{
        displayName: branding.displayName,
        primaryColor: branding.primaryColor,
        logoUrl: branding.logoUrl,
      }}>
      {children}
    </SharedStaffLayout>
  );
}
