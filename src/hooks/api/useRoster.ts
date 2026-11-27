'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createClass,
  createStudent,
  deleteClass,
  importStudents,
  inviteTeacher,
  listClasses,
  listImportErrors,
  listParentExceptions,
  listStudents,
  listTeachers,
  reinviteTeacher,
  resolveParentException,
  updateClass,
  updateStudent,
  updateTeacher,
  type CreateClassInput,
  type CreateStudentInput,
  type InviteTeacherInput,
  type ListStudentsParams,
  type UpdateClassInput,
  type UpdateStudentInput,
  type UpdateTeacherInput,
} from '@/lib/api/roster';
import { queryKeys } from '@/lib/query/keys';

export function useClassesQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.schools.classes(slug),
    queryFn: () => listClasses(slug),
    enabled: Boolean(slug),
  });
}

export function useCreateClassMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateClassInput) => createClass(slug, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.schools.classes(slug),
      });
    },
  });
}

export function useUpdateClassMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { sectionId: string } & UpdateClassInput) => {
      const { sectionId, ...body } = input;
      return updateClass(slug, sectionId, body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.schools.classes(slug),
      });
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'schools', slug, 'students'],
      });
    },
  });
}

export function useDeleteClassMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sectionId: string) => deleteClass(slug, sectionId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.schools.classes(slug),
      });
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'schools', slug, 'teachers'],
      });
    },
  });
}

export function useStudentsQuery(slug: string, filters: ListStudentsParams = {}) {
  return useQuery({
    queryKey: queryKeys.schools.students(slug, filters),
    queryFn: () => listStudents(slug, filters),
    enabled: Boolean(slug),
  });
}

export function useCreateStudentMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateStudentInput) => createStudent(slug, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'schools', slug, 'students'],
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.schools.classes(slug),
      });
    },
  });
}

export function useUpdateStudentMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { studentId: string } & UpdateStudentInput) => {
      const { studentId, ...body } = input;
      return updateStudent(slug, studentId, body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'schools', slug, 'students'],
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.schools.classes(slug),
      });
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'schools', slug, 'parent-exceptions'],
      });
    },
  });
}

export function useTeachersQuery(slug: string, filters: { q?: string } = {}) {
  return useQuery({
    queryKey: queryKeys.schools.teachers(slug, filters),
    queryFn: () => listTeachers(slug, filters),
    enabled: Boolean(slug),
  });
}

export function useInviteTeacherMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: InviteTeacherInput) => inviteTeacher(slug, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'schools', slug, 'teachers'],
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.schools.classes(slug),
      });
    },
  });
}

export function useReinviteTeacherMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (teacherId: string) => reinviteTeacher(slug, teacherId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'schools', slug, 'teachers'],
      });
    },
  });
}

export function useUpdateTeacherMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { teacherId: string } & UpdateTeacherInput) => {
      const { teacherId, ...body } = input;
      return updateTeacher(slug, teacherId, body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'schools', slug, 'teachers'],
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.schools.classes(slug),
      });
    },
  });
}

export function useImportStudentsMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { rows: Record<string, string>[]; filename?: string }) =>
      importStudents(slug, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'schools', slug, 'students'],
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.schools.classes(slug),
      });
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'schools', slug, 'import-errors'],
      });
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'schools', slug, 'parent-exceptions'],
      });
    },
  });
}

export function useImportErrorsQuery(
  slug: string,
  filters: { jobId?: string } = {},
) {
  return useQuery({
    queryKey: queryKeys.schools.importErrors(slug, filters),
    queryFn: () => listImportErrors(slug, filters),
    enabled: Boolean(slug),
  });
}

export function useParentExceptionsQuery(
  slug: string,
  filters: { status?: 'pending' | 'resolved' } = {},
) {
  return useQuery({
    queryKey: queryKeys.schools.parentExceptions(slug, filters),
    queryFn: () => listParentExceptions(slug, filters),
    enabled: Boolean(slug),
  });
}

export function useResolveParentExceptionMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { exceptionId: string; phone: string }) =>
      resolveParentException(slug, input.exceptionId, { phone: input.phone }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'schools', slug, 'parent-exceptions'],
      });
      void queryClient.invalidateQueries({
        queryKey: ['edution', 'schools', slug, 'students'],
      });
    },
  });
}
