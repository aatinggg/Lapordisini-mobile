import api, { getToken } from './auth.service';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ReportStatus = 'semua' | 'menunggu' | 'disetujui' | 'ditolak';

export interface Report {
  id: string | number;
  laporan_id?: string | number;
  title: string;
  category?: string;
  category_id?: string | number;
  description: string;
  image?: string | null;
  status: 'menunggu' | 'disetujui' | 'ditolak';
  created_at: string;
  updated_at: string;
}

export interface ReportStats {
  total: number;
  menunggu: number;
  disetujui: number;
  ditolak: number;
}

// Sesuai dengan field yang diterima backend createLaporan
export interface CreateReportPayload {
  title: string;
  description: string;
  category_id?: number | null; // opsional sesuai backend
  image?: string | null;       // satu gambar, field name "image"
}

export interface Notification {
  id: string | number;
  title: string;
  message: string;
  is_read: boolean;
  type: 'success' | 'info' | 'error' | 'warning';
  created_at: string;
}

export interface UserProfile {
  id: string | number;
  name: string;
  email: string;
  phone: string;
  rt_rw: string;
  address: string;
  avatar?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function extractArray<T>(raw: any, keys = ['data', 'laporan', 'reports']): T[] {
  if (Array.isArray(raw)) return raw as T[];
  for (const key of keys) {
    if (raw && Array.isArray(raw[key])) return raw[key] as T[];
  }
  return [];
}

function extractObject<T>(raw: any, keys = ['data', 'laporan', 'user', 'profile']): T {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const key of keys) {
      if (raw[key] && typeof raw[key] === 'object' && !Array.isArray(raw[key])) {
        return raw[key] as T;
      }
    }
    return raw as T;
  }
  return raw as T;
}

const isWeb = typeof document !== 'undefined';

// Helper: kirim FormData via fetch (web) atau axios (native)
async function postFormData(endpoint: string, formData: FormData): Promise<any> {
  if (isWeb) {
    const token = await getToken();
    const baseUrl = (api.defaults.baseURL ?? '').replace(/\/$/, '');
    const response = await fetch(`${baseUrl}${endpoint}`, {
      method: 'POST',
      // JANGAN set Content-Type — browser set sendiri beserta boundary
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const text = await response.text();
    let result: any;
    try { result = JSON.parse(text); } catch {
      const err: any = new Error(`Server error ${response.status}`);
      err.response = { status: response.status, data: text };
      throw err;
    }
    if (!response.ok) {
      const err: any = new Error(result?.message ?? `Request failed with status ${response.status}`);
      err.response = { status: response.status, data: result };
      throw err;
    }
    return result;
  } else {
    const { data } = await api.post(endpoint, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  }
}

// Helper: konversi URI gambar ke File (web) atau object native
async function buildImageField(uri: string, fieldName: string, index = 0): Promise<{ field: string; value: any } | null> {
  const filename = uri.split('/').pop() ?? `photo_${index}.jpg`;
  const ext = (/\.(\w+)$/.exec(filename)?.[1] ?? 'jpg').toLowerCase();
  const mimeType = `image/${ext === 'jpg' ? 'jpeg' : ext}`;

  if (isWeb) {
    try {
      const res = await fetch(uri);
      const blob = await res.blob();
      return { field: fieldName, value: new File([blob], filename, { type: mimeType }) };
    } catch {
      return null;
    }
  } else {
    return { field: fieldName, value: { uri, name: filename, type: mimeType } };
  }
}

export interface Category {
  id: number;
  name: string;
}

export async function getCategories(): Promise<Category[]> {
  try {
    const { data } = await api.get('/categories');
    return extractArray<Category>(data, ['data', 'categories']);
  } catch {
    return [];
  }
}

export async function getReports(status?: ReportStatus): Promise<Report[]> {
  const params = status && status !== 'semua' ? { status } : {};
  const { data } = await api.get('/laporan', { params });
  return extractArray<Report>(data);
}

export async function getReportStats(): Promise<ReportStats> {
  try {
    const { data } = await api.get('/laporan/stats');
    const stats = extractObject<ReportStats>(data);
    if (typeof stats?.total === 'number') return stats;
    throw new Error('invalid shape');
  } catch {
    try {
      const reports = await getReports();
      return {
        total: reports.length,
        menunggu: reports.filter((r) => r.status === 'menunggu').length,
        disetujui: reports.filter((r) => r.status === 'disetujui').length,
        ditolak: reports.filter((r) => r.status === 'ditolak').length,
      };
    } catch {
      return { total: 0, menunggu: 0, disetujui: 0, ditolak: 0 };
    }
  }
}

export async function createReport(payload: CreateReportPayload): Promise<Report> {
  const formData = new FormData();
  formData.append('title', payload.title);
  formData.append('description', payload.description);

  if (payload.category_id != null) {
    formData.append('category_id', String(payload.category_id));
  }

  // Backend pakai upload.single('image') — satu file, field name "image"
  if (payload.image) {
    const imageField = await buildImageField(payload.image, 'image');
    if (imageField) {
      formData.append(imageField.field, imageField.value);
    }
  }

  const result = await postFormData('/laporan', formData);
  return extractObject<Report>(result);
}

// ─── Notifications ────────────────────────────────────────────────────────────

export async function getNotifications(): Promise<Notification[]> {
  try {
    const { data } = await api.get('/notifications');
    return extractArray<Notification>(data);
  } catch (err: any) {
    if (err?.response?.status === 404) return [];
    throw err;
  }
}

export async function markAllNotificationsRead(): Promise<void> {
  try {
    await api.post('/notifications/read-all');
  } catch (err: any) {
    if (err?.response?.status === 404) return;
    throw err;
  }
}

export async function markNotificationRead(id: string | number): Promise<void> {
  try {
    await api.post(`/notifications/${id}/read`);
  } catch (err: any) {
    if (err?.response?.status === 404) return;
    throw err;
  }
}

// ─── Profile ──────────────────────────────────────────────────────────────────

export async function getProfile(): Promise<UserProfile> {
  try {
    const { data } = await api.get('/users/me');
    return extractObject<UserProfile>(data, ['data', 'user', 'profile']);
  } catch (err: any) {
    if (err?.response?.status === 404) {
      const { data } = await api.get('/profile');
      return extractObject<UserProfile>(data, ['data', 'user', 'profile']);
    }
    throw err;
  }
}

export async function updateProfile(payload: Partial<UserProfile>): Promise<UserProfile> {
  try {
    const { data } = await api.put('/users/me', payload);
    return extractObject<UserProfile>(data, ['data', 'user', 'profile']);
  } catch (err: any) {
    if (err?.response?.status === 404) {
      const { data } = await api.put('/profile', payload);
      return extractObject<UserProfile>(data, ['data', 'user', 'profile']);
    }
    throw err;
  }
}

export async function uploadAvatar(uri: string): Promise<{ avatar: string }> {
  const formData = new FormData();
  const imageField = await buildImageField(uri, 'avatar');
  if (!imageField) throw new Error('Gagal membaca file gambar');
  formData.append(imageField.field, imageField.value);

  if (isWeb) {
    const result = await postFormData('/profile/avatar', formData);
    return extractObject<{ avatar: string }>(result);
  } else {
    try {
      const { data } = await api.post('/users/me/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return extractObject<{ avatar: string }>(data);
    } catch (err: any) {
      if (err?.response?.status === 404) {
        const { data } = await api.post('/profile/avatar', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        return extractObject<{ avatar: string }>(data);
      }
      throw err;
    }
  }
}
