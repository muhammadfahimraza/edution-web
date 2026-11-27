'use client';

import { SchoolAdminLearnPackScreen } from '@/screens/school-admin/Learn/SchoolAdminLearnPackScreen';

/** Teacher pack editor reuses school-admin pack CMS (ACL enforced on API). */
export function TeacherLearnPackScreen({
  slug,
  packId,
}: {
  slug: string;
  packId: string;
}) {
  return <SchoolAdminLearnPackScreen slug={slug} packId={packId} />;
}
