import { Suspense } from 'react';
import { TeacherSubmissionInboxScreen } from '@/screens/teacher/SubmissionInbox/TeacherSubmissionInboxScreen';

type PageProps = { params: Promise<{ slug: string }> };

export default async function TeacherSubmissionsPage({ params }: PageProps) {
  const { slug } = await params;
  return (
    <Suspense fallback={<p className="p-4 text-sm">Loading…</p>}>
      <TeacherSubmissionInboxScreen slug={slug} />
    </Suspense>
  );
}
