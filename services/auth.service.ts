import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// Ganti dengan URL backend Anda
// const API_BASE_URL = 'http://192.168.137.1:5000/Lapordisini';
const API_BASE_URL = 'http://localhost:5000/api/Lapordisini';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor: tambahkan token ke setiap request
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER: 'auth_user',
  REMEMBER_ME: 'remember_me',
};

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  passwordConfirmation: string;
}

export interface AuthUser {
  id: string | number;
  name: string;
  email: string;
  phone?: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
  message?: string;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  user: AuthUser;
}

// ─── Login ────────────────────────────────────────────────────────────────────
export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login', {
    email: payload.email,
    password: payload.password,
  });

  await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
  await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));

  if (payload.rememberMe) {
    await AsyncStorage.setItem(STORAGE_KEYS.REMEMBER_ME, payload.email);
  } else {
    await AsyncStorage.removeItem(STORAGE_KEYS.REMEMBER_ME);
  }

  return data;
}

// ─── Register ─────────────────────────────────────────────────────────────────
export async function register(payload: RegisterPayload): Promise<RegisterResponse> {
  const { data } = await api.post<RegisterResponse>('/auth/register', {
    name: payload.name,
    email: payload.email,
    password: payload.password,
  });

  // Backend tidak return token saat register — user harus login setelah daftar.

  return data;
}

// ─── Logout ───────────────────────────────────────────────────────────────────
export async function logout(): Promise<void> {
  try {
    await api.post('/auth/logout');
  } catch {
    // abaikan error jaringan saat logout
  } finally {
    await AsyncStorage.multiRemove([STORAGE_KEYS.TOKEN, STORAGE_KEYS.USER]);
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
export async function getStoredUser(): Promise<AuthUser | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.USER);
  return raw ? (JSON.parse(raw) as AuthUser) : null;
}

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
}

export async function isAuthenticated(): Promise<boolean> {
  const token = await getToken();
  return !!token;
}

export async function getSavedEmail(): Promise<string | null> {
  return AsyncStorage.getItem(STORAGE_KEYS.REMEMBER_ME);
}

export default api;
