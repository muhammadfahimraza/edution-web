import { SchoolAdminStudentsScreen } from '@/screens/school-admin/Students/SchoolAdminStudentsScreen';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function SchoolAdminStudentsPage({ params }: PageProps) {
  const { slug } = await params;
  return <SchoolAdminStudentsScreen slug={slug} />;
}
