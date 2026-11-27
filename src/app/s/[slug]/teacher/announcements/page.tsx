import { TeacherClassAnnouncementScreen } from '@/screens/teacher/ClassAnnouncement/TeacherClassAnnouncementScreen';

type PageProps = { params: Promise<{ slug: string }> };

export default async function TeacherAnnouncementsPage({ params }: PageProps) {
  const { slug } = await params;
  return <TeacherClassAnnouncementScreen slug={slug} />;
}
