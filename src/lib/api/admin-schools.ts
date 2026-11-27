import { apiRequest } from './client';

export type CreateSchoolInput = {
  name: string;
  country?: string;
  contactEmail: string;
  slug: string;
  /** Soft seat cap; omit to use default 500. */
  seatLimit?: number;
  /** Negotiated PKR/seat; omit to use standard 100. */
  pricePerSeatPkr?: number;
  branding?: {
    primaryColor?: string;
    displayName?: string;
  };
};

export type AdminSchoolRow = {
  id: string;
  name: string;
  slug: string;
  country: string | null;
  contactEmail: string | null;
  status: string;
  seatLimit: number;
  pricePerSeatPkr: number;
  billingActive: boolean;
  studentCount: number;
  createdAt: string;
};

export type CreatedSchool = AdminSchoolRow;

export type CreateSchoolResponse = {
  school: Omit<CreatedSchool, 'studentCount' | 'billingActive'> & {
    billingActive?: boolean;
  };
  initialAdmin: {
    email: string;
    temporaryPassword: string;
    role: 'school_admin';
  };
};

export function listAdminSchools() {
  return apiRequest<{ schools: AdminSchoolRow[] }>('/admin/schools');
}

export function checkAdminSlug(slug: string) {
  return apiRequest<{
    available: boolean;
    slug: string;
    reason: 'ok' | 'taken' | 'invalid';
  }>(`/admin/schools/check-slug?slug=${encodeURIComponent(slug)}`);
}

export function createAdminSchool(input: CreateSchoolInput, idempotencyKey?: string) {
  return apiRequest<CreateSchoolResponse>('/admin/schools', {
    method: 'POST',
    body: input,
    headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
  });
}

export function updateAdminSchoolBilling(
  schoolId: string,
  input: {
    seatLimit?: number;
    pricePerSeatPkr?: number;
    billingActive?: boolean;
  },
) {
  return apiRequest<{ school: AdminSchoolRow }>(`/admin/schools/${schoolId}`, {
    method: 'PATCH',
    body: input,
  });
}

export function inviteAdminSchoolContact(schoolId: string) {
  return apiRequest<{
    ok: true;
    emailed: string;
    temporaryPassword?: string;
  }>(`/admin/schools/${schoolId}/invite-contact`, {
    method: 'POST',
  });
}

export function slugifySchoolName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
}
