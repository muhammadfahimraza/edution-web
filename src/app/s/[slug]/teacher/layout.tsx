import { notFound } from 'next/navigation';
import { TeacherShell } from '@/components/layout/school/TeacherShell';
import { fetchPublicSchoolBranding } from '@/lib/api/school-branding.server';

export default async function TeacherLayout({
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
    <TeacherShell
      slug={slug}
      branding={{
        displayName: branding.displayName,
        primaryColor: branding.primaryColor,
        logoUrl: branding.logoUrl,
      }}>
      {children}
    </TeacherShell>
  );
}
