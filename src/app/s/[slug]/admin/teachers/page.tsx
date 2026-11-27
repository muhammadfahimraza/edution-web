import { SchoolAdminTeachersScreen } from '@/screens/school-admin/Teachers/SchoolAdminTeachersScreen';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function SchoolAdminTeachersPage({ params }: PageProps) {
  const { slug } = await params;
  return <SchoolAdminTeachersScreen slug={slug} />;
}
