import { SchoolAdminAcademicYearsScreen } from '@/screens/school-admin/AcademicYears/SchoolAdminAcademicYearsScreen';

export default async function SchoolAdminAcademicYearsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <SchoolAdminAcademicYearsScreen slug={slug} />;
}
