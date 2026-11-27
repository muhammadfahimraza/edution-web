'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createTeacherAnnouncement,
  createTeacherHomework,
  deleteTeacherHomework,
  getTeacherDashboard,
  getTeacherMe,
  getTeacherRoster,
  getTeacherTimetable,
  gradeTeacherSubmission,
  listTeacherAnnouncements,
  listTeacherClasses,
  listTeacherHomework,
  listTeacherSubmissions,
  updateTeacherHomework,
  type CreateTeacherHomeworkInput,
} from '@/lib/api/teacher';
import { queryKeys } from '@/lib/query/keys';

export function useTeacherMeQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.teacher.me(slug),
    queryFn: () => getTeacherMe(slug),
    enabled: Boolean(slug),
  });
}

export function useTeacherDashboardQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.teacher.dashboard(slug),
    queryFn: () => getTeacherDashboard(slug),
    enabled: Boolean(slug),
  });
}

export function useTeacherClassesQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.teacher.classes(slug),
    queryFn: () => listTeacherClasses(slug),
    enabled: Boolean(slug),
  });
}

export function useTeacherHomeworkQuery(
  slug: string,
  filters: { classSectionId?: string } = {},
) {
  return useQuery({
    queryKey: queryKeys.teacher.homework(slug, filters),
    queryFn: () => listTeacherHomework(slug, filters),
    enabled: Boolean(slug),
  });
}

export function useCreateTeacherHomeworkMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTeacherHomeworkInput) =>
      createTeacherHomework(slug, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'teacher', slug, 'homework'],
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.teacher.dashboard(slug),
      });
    },
  });
}

export function useUpdateTeacherHomeworkMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      homeworkId: string;
      patch: Parameters<typeof updateTeacherHomework>[2];
    }) => updateTeacherHomework(slug, input.homeworkId, input.patch),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'teacher', slug, 'homework'],
      });
    },
  });
}

export function useDeleteTeacherHomeworkMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (homeworkId: string) => deleteTeacherHomework(slug, homeworkId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'teacher', slug, 'homework'],
      });
    },
  });
}

export function useTeacherSubmissionsQuery(
  slug: string,
  filters: { homeworkId?: string; status?: 'pending' | 'submitted' | 'graded' } = {},
) {
  return useQuery({
    queryKey: queryKeys.teacher.submissions(slug, filters),
    queryFn: () => listTeacherSubmissions(slug, filters),
    enabled: Boolean(slug),
  });
}

export function useGradeTeacherSubmissionMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      submissionId: string;
      grade: string;
      feedback?: string;
    }) =>
      gradeTeacherSubmission(slug, input.submissionId, {
        grade: input.grade,
        feedback: input.feedback,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'teacher', slug, 'submissions'],
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.teacher.dashboard(slug),
      });
    },
  });
}

export function useTeacherRosterQuery(slug: string, classSectionId?: string) {
  return useQuery({
    queryKey: queryKeys.teacher.roster(slug, { classSectionId }),
    queryFn: () => getTeacherRoster(slug, classSectionId),
    enabled: Boolean(slug),
  });
}

export function useTeacherAnnouncementsQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.teacher.announcements(slug),
    queryFn: () => listTeacherAnnouncements(slug),
    enabled: Boolean(slug),
  });
}

export function useCreateTeacherAnnouncementMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      title: string;
      body: string;
      classSectionId: string;
    }) => createTeacherAnnouncement(slug, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.teacher.announcements(slug),
      });
    },
  });
}

export function useTeacherTimetableQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.teacher.timetable(slug),
    queryFn: () => getTeacherTimetable(slug),
    enabled: Boolean(slug),
  });
}
