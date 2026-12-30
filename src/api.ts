import type {
  AdminDashboardPayload,
  AdminMentor,
  AdminUser,
  ApplicationItem,
  PublicBootstrap,
  SessionFormatItem,
  SessionItem,
  SiteSettings,
  TestimonialItem,
} from './types';

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let data: unknown = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await res.json();
  }

  if (!res.ok) {
    const msg =
      data && typeof data === 'object' && 'error' in data
        ? String((data as { error: unknown }).error)
        : `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data as T;
}

export const api = {
  // Public
  getPublicBootstrap: () => request<PublicBootstrap>('/api/public/bootstrap'),
  submitApplication: (payload: {
    name: string;
    institution: string;
    email: string;
    phone?: string;
    role: string;
    preferredTrack: string;
  }) =>
    request<{ ok: boolean; id: string; message: string }>('/api/public/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Auth
  me: () => request<{ authenticated: boolean; admin: AdminUser | null }>('/api/auth/me'),
  login: (email: string, password: string) =>
    request<{ authenticated: boolean; admin: AdminUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  // Admin Dashboard
  getDashboard: () => request<AdminDashboardPayload>('/api/admin/dashboard'),

  // Mentors
  createMentor: (payload: Omit<AdminMentor, 'id' | 'trackLabel' | 'color'>) =>
    request<AdminMentor>('/api/admin/mentors', { method: 'POST', body: JSON.stringify(payload) }),
  updateMentor: (id: string, payload: Partial<AdminMentor>) =>
    request<AdminMentor>(`/api/admin/mentors/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteMentor: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/mentors/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Applications
  updateApplication: (id: string, payload: { status?: string; notes?: string }) =>
    request<ApplicationItem>(`/api/admin/applications/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteApplication: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/applications/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Sessions
  createSession: (payload: Omit<SessionItem, 'id'>) =>
    request<SessionItem>('/api/admin/sessions', { method: 'POST', body: JSON.stringify(payload) }),
  updateSession: (id: string, payload: Partial<SessionItem>) =>
    request<SessionItem>(`/api/admin/sessions/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteSession: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Session Formats
  createFormat: (payload: Omit<SessionFormatItem, 'id'>) =>
    request<SessionFormatItem>('/api/admin/formats', { method: 'POST', body: JSON.stringify(payload) }),
  updateFormat: (id: string, payload: Partial<SessionFormatItem>) =>
    request<SessionFormatItem>(`/api/admin/formats/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteFormat: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/formats/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Testimonials
  createTestimonial: (payload: Omit<TestimonialItem, 'id'>) =>
    request<TestimonialItem>('/api/admin/testimonials', { method: 'POST', body: JSON.stringify(payload) }),
  updateTestimonial: (id: string, payload: Partial<TestimonialItem>) =>
    request<TestimonialItem>(`/api/admin/testimonials/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteTestimonial: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/testimonials/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Settings
  saveSettings: (payload: SiteSettings) =>
    request<SiteSettings>('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }),

  // Admin Access
  createAdmin: (payload: { name: string; email: string; password: string; role: string }) =>
    request<AdminUser>('/api/admin/admins', { method: 'POST', body: JSON.stringify(payload) }),
  updateAdmin: (id: string, payload: { name: string; email: string; password?: string; role: string }) =>
    request<AdminUser>(`/api/admin/admins/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteAdmin: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/admins/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Backup & Reset
  exportBackup: () => request<AdminDashboardPayload & { exportedAt: string }>('/api/admin/export'),
  resetDefaults: () => request<AdminDashboardPayload>('/api/admin/reset', { method: 'POST' }),
};
