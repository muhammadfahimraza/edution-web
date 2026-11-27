import { SchoolAdminSettingsScreen } from '@/screens/school-admin/Settings/SchoolAdminSettingsScreen';

type PageProps = { params: Promise<{ slug: string }> };

export default async function SchoolAdminSettingsPage({ params }: PageProps) {
  const { slug } = await params;
  return <SchoolAdminSettingsScreen slug={slug} />;
}
