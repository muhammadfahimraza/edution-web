'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createAcademicTerm,
  createAcademicYear,
  deleteAcademicTerm,
  getSchoolBranding,
  getSchoolSubscription,
  listAcademicYears,
  setCurrentAcademicTerm,
  setCurrentAcademicYear,
  updateSchoolBranding,
  uploadSchoolLogo,
  type SchoolBrandingDto,
} from '@/lib/api/schools';
import { queryKeys } from '@/lib/query/keys';

export function useSchoolBrandingQuery(slug: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.schools.branding(slug),
    queryFn: () => getSchoolBranding(slug),
    enabled: enabled && Boolean(slug),
    staleTime: 30_000,
  });
}

export function useUpdateBrandingMutation(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      displayName?: string;
      primaryColor?: string;
      shortName?: string;
    }) => updateSchoolBranding(slug, input),
    onSuccess: data => {
      queryClient.setQueryData(queryKeys.schools.branding(slug), data);
    },
  });
}

export function useUploadLogoMutation(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => uploadSchoolLogo(slug, file),
    onSuccess: data => {
      queryClient.setQueryData(queryKeys.schools.branding(slug), data);
    },
  });
}

export function useAcademicYearsQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.schools.academicYears(slug),
    queryFn: () => listAcademicYears(slug),
    enabled: Boolean(slug),
  });
}

export function useCreateAcademicYearMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      label: string;
      startDate: string;
      endDate: string;
      setCurrent?: boolean;
    }) => createAcademicYear(slug, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.schools.academicYears(slug),
      });
    },
  });
}

export function useCreateAcademicTermMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      yearId: string;
      name: string;
      startDate: string;
      endDate: string;
    }) =>
      createAcademicTerm(slug, input.yearId, {
        name: input.name,
        startDate: input.startDate,
        endDate: input.endDate,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.schools.academicYears(slug),
      });
    },
  });
}

export function useSetCurrentYearMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (yearId: string) => setCurrentAcademicYear(slug, yearId),
    onSuccess: data => {
      queryClient.setQueryData(queryKeys.schools.academicYears(slug), data);
    },
  });
}

export function useSetCurrentTermMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (termId: string) => setCurrentAcademicTerm(slug, termId),
    onSuccess: data => {
      queryClient.setQueryData(queryKeys.schools.academicYears(slug), data);
    },
  });
}

export function useDeleteAcademicTermMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (termId: string) => deleteAcademicTerm(slug, termId),
    onSuccess: data => {
      queryClient.setQueryData(queryKeys.schools.academicYears(slug), data);
    },
  });
}

export function useSchoolSubscriptionQuery(slug: string) {
  return useQuery({
    queryKey: [...queryKeys.schools.detail(slug), 'subscription'] as const,
    queryFn: () => getSchoolSubscription(slug),
    enabled: Boolean(slug),
  });
}

export type { SchoolBrandingDto };
