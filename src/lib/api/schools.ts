import { apiRequest } from './client';

export type SchoolBrandingDto = {
  displayName: string;
  primaryColor: string;
  logoUrl: string | null;
  hasLogo?: boolean;
  shortName: string | null;
};

export type AcademicYearStatus = 'current' | 'upcoming' | 'archived';

export type AcademicTermDto = {
  id: string;
  yearId: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
};

export type AcademicYearDto = {
  id: string;
  label: string;
  status: AcademicYearStatus;
  startDate: string;
  endDate: string;
  terms?: AcademicTermDto[];
};

export function getSchoolBranding(slug: string) {
  return apiRequest<SchoolBrandingDto>(`/schools/${encodeURIComponent(slug)}/branding`, {
    skipAuth: true,
  });
}

export function updateSchoolBranding(
  slug: string,
  input: { displayName?: string; primaryColor?: string; shortName?: string },
) {
  return apiRequest<SchoolBrandingDto>(`/schools/${encodeURIComponent(slug)}/branding`, {
    method: 'PUT',
    body: input,
  });
}

export function uploadSchoolLogo(slug: string, file: File) {
  const form = new FormData();
  form.append('logo', file);
  return apiRequest<SchoolBrandingDto>(
    `/schools/${encodeURIComponent(slug)}/branding/logo`,
    {
      method: 'POST',
      body: form,
    },
  );
}

export function listAcademicYears(slug: string) {
  return apiRequest<{ years: AcademicYearDto[] }>(
    `/schools/${encodeURIComponent(slug)}/academic-years?include=terms`,
  );
}

export function createAcademicYear(
  slug: string,
  input: { label: string; startDate: string; endDate: string; setCurrent?: boolean },
) {
  return apiRequest<{ year: AcademicYearDto }>(
    `/schools/${encodeURIComponent(slug)}/academic-years`,
    { method: 'POST', body: input },
  );
}

export function createAcademicTerm(
  slug: string,
  yearId: string,
  input: { name: string; startDate: string; endDate: string },
) {
  return apiRequest<{ term: AcademicTermDto }>(
    `/schools/${encodeURIComponent(slug)}/academic-years/${yearId}/terms`,
    { method: 'POST', body: input },
  );
}

export function setCurrentAcademicYear(slug: string, yearId: string) {
  return apiRequest<{ years: AcademicYearDto[] }>(
    `/schools/${encodeURIComponent(slug)}/academic-years/${yearId}/current`,
    { method: 'PATCH' },
  );
}

export function setCurrentAcademicTerm(slug: string, termId: string) {
  return apiRequest<{ years: AcademicYearDto[] }>(
    `/schools/${encodeURIComponent(slug)}/terms/${termId}/current`,
    { method: 'PATCH' },
  );
}

export function deleteAcademicTerm(slug: string, termId: string) {
  return apiRequest<{ years: AcademicYearDto[] }>(
    `/schools/${encodeURIComponent(slug)}/terms/${termId}`,
    { method: 'DELETE' },
  );
}

export type SchoolSubscriptionDto = {
  schoolName: string;
  slug: string;
  seatLimit: number;
  seatsUsed: number;
  pricePerSeatPkr: number;
  billingActive: boolean;
  message: string;
};

export function getSchoolSubscription(slug: string) {
  return apiRequest<SchoolSubscriptionDto>(
    `/schools/${encodeURIComponent(slug)}/subscription`,
  );
}
