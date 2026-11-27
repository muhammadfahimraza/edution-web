import { apiRequest } from './client';

export type StaffRoleApi = 'school_admin' | 'principal' | 'teacher' | 'field';

export type AdminLoginResponse = {
  accessToken: string;
  refreshToken: string;
  admin: {
    id: string;
    email: string;
    displayName: string | null;
    role: 'platform_admin';
  };
};

export type StaffLoginSuccess = {
  requiresOtp: false;
  accessToken: string;
  refreshToken: string;
  staff: {
    id: string;
    email: string;
    displayName: string | null;
    role: StaffRoleApi;
    schoolId: string;
    schoolSlug: string;
    schoolName: string;
  };
};

export type StaffLoginOtpChallenge = {
  requiresOtp: true;
  requestId: string;
  expiresInSeconds: number;
  email: string;
  schoolSlug: string;
  role: StaffRoleApi;
};

export type StaffLoginResponse = StaffLoginSuccess | StaffLoginOtpChallenge;

export type SessionResponse =
  | {
      typ: 'platform_admin';
      admin: AdminLoginResponse['admin'];
    }
  | {
      typ: 'staff';
      staff: StaffLoginSuccess['staff'];
    }
  | {
      typ: 'parent';
      parent: { id: string; phoneE164: string; displayName: string | null };
      children: unknown[];
    }
  | {
      typ: 'student';
      student: {
        id: string;
        studentCode: string;
        displayName: string;
        className: string | null;
        schoolId: string;
        schoolSlug: string;
        schoolName: string;
      };
    };

export function loginAdmin(email: string, password: string) {
  return apiRequest<AdminLoginResponse>('/auth/admin/login', {
    body: { email, password },
    skipAuth: true,
  });
}

export function loginStaff(input: {
  email: string;
  password: string;
  schoolSlug?: string;
  preferOtp?: boolean;
}) {
  return apiRequest<StaffLoginResponse>('/auth/staff/login', {
    body: input,
    skipAuth: true,
  });
}

export function verifyStaffOtp(input: {
  email: string;
  code: string;
  requestId?: string;
}) {
  return apiRequest<Omit<StaffLoginSuccess, 'requiresOtp'>>('/auth/staff/otp/verify', {
    body: input,
    skipAuth: true,
  });
}

export function resendStaffOtp(email: string) {
  return apiRequest<{ requestId: string; expiresInSeconds: number; email: string }>(
    '/auth/staff/otp/resend',
    { body: { email }, skipAuth: true },
  );
}

export function fetchSession() {
  return apiRequest<SessionResponse>('/auth/session');
}

export function logout(refreshToken?: string) {
  return apiRequest<void>('/auth/logout', {
    body: { refreshToken },
    // Authenticated proxy path so refresh cookie can be forwarded by the BFF if needed
  });
}

export function changeStaffPassword(input: {
  currentPassword: string;
  newPassword: string;
}) {
  return apiRequest<{ ok: true }>('/auth/staff/change-password', { body: input });
}

export function forgotStaffPassword(email: string) {
  return apiRequest<{ ok: true; message: string }>(
    '/auth/staff/forgot-password',
    {
      body: { email },
      skipAuth: true,
    },
  );
}

export function resetStaffPassword(input: {
  email: string;
  code: string;
  newPassword: string;
  requestId?: string;
}) {
  return apiRequest<{ ok: true }>('/auth/staff/reset-password', {
    body: input,
    skipAuth: true,
  });
}
