import { notFound } from 'next/navigation';
import { FieldShell } from '@/components/layout/school/FieldShell';
import { fetchPublicSchoolBranding } from '@/lib/api/school-branding.server';

export default async function FieldLayout({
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
    <FieldShell
      slug={slug}
      branding={{
        displayName: branding.displayName,
        primaryColor: branding.primaryColor,
        logoUrl: branding.logoUrl,
      }}>
      {children}
    </FieldShell>
  );
}
