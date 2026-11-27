import { TeacherClassRosterScreen } from '@/screens/teacher/ClassRoster/TeacherClassRosterScreen';

type PageProps = { params: Promise<{ slug: string }> };

export default async function TeacherRosterPage({ params }: PageProps) {
  const { slug } = await params;
  return <TeacherClassRosterScreen slug={slug} />;
}
