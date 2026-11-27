import { TeacherTimetableScreen } from '@/screens/teacher/Timetable/TeacherTimetableScreen';

type PageProps = { params: Promise<{ slug: string }> };

export default async function TeacherTimetablePage({ params }: PageProps) {
  const { slug } = await params;
  return <TeacherTimetableScreen slug={slug} />;
}
