import { TeacherClassChatScreen } from '@/screens/teacher/ClassChat/TeacherClassChatScreen';

type PageProps = { params: Promise<{ slug: string }> };

export default async function TeacherChatPage({ params }: PageProps) {
  const { slug } = await params;
  return <TeacherClassChatScreen slug={slug} />;
}
