'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchSession,
  forgotStaffPassword,
  loginAdmin,
  loginStaff,
  logout,
  resendStaffOtp,
  resetStaffPassword,
  verifyStaffOtp,
  type AdminLoginResponse,
  type StaffLoginResponse,
} from '@/lib/api/auth';
import {
  clearAuthSession,
  getAccessToken,
  saveAuthSession,
  type StoredSession,
} from '@/lib/auth-session';
import { queryKeys } from '@/lib/query/keys';
import { clearPersistedQueryCache } from '@/lib/query/persist';

export function useAuthSession(enabled = true) {
  return useQuery({
    queryKey: queryKeys.auth.session(),
    queryFn: fetchSession,
    enabled: enabled && Boolean(getAccessToken()),
    staleTime: 30_000,
  });
}

export function useAdminLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { email: string; password: string }) =>
      loginAdmin(input.email, input.password),
    onSuccess: async (result: AdminLoginResponse) => {
      const session: StoredSession = {
        typ: 'platform_admin',
        admin: result.admin,
      };
      await saveAuthSession({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        session,
      });
      queryClient.setQueryData(queryKeys.auth.session(), {
        typ: 'platform_admin',
        admin: result.admin,
      });
    },
  });
}

export function useStaffLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginStaff,
    onSuccess: async (result: StaffLoginResponse) => {
      if (result.requiresOtp) {
        return;
      }
      const session: StoredSession = {
        typ: 'staff',
        staff: result.staff,
      };
      await saveAuthSession({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        session,
      });
      queryClient.setQueryData(queryKeys.auth.session(), {
        typ: 'staff',
        staff: result.staff,
      });
    },
  });
}

export function useStaffOtpVerifyMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: verifyStaffOtp,
    onSuccess: async result => {
      const session: StoredSession = {
        typ: 'staff',
        staff: result.staff,
      };
      await saveAuthSession({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        session,
      });
      queryClient.setQueryData(queryKeys.auth.session(), {
        typ: 'staff',
        staff: result.staff,
      });
    },
  });
}

export function useStaffOtpResendMutation() {
  return useMutation({
    mutationFn: (email: string) => resendStaffOtp(email),
  });
}

export function useForgotStaffPasswordMutation() {
  return useMutation({
    mutationFn: (email: string) => forgotStaffPassword(email),
  });
}

export function useResetStaffPasswordMutation() {
  return useMutation({
    mutationFn: resetStaffPassword,
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      try {
        // Proxy injects refresh token from httpOnly cookie.
        await logout();
      } finally {
        await clearAuthSession();
      }
    },
    onSettled: async () => {
      await queryClient.cancelQueries();
      queryClient.clear();
      clearPersistedQueryCache();
    },
  });
}
