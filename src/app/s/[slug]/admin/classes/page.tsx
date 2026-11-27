import { SchoolAdminClassesScreen } from '@/screens/school-admin/Classes/SchoolAdminClassesScreen';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function SchoolAdminClassesPage({ params }: PageProps) {
  const { slug } = await params;
  return <SchoolAdminClassesScreen slug={slug} />;
}
