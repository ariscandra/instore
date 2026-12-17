import axios from 'axios';

export const TOKEN_KEY = 'inforsa_admin_token';
export const ADMIN_KEY = 'inforsa_admin_user';

function normalizeApiBaseUrl(value) {
  const trimmed = String(value || '')
    .trim()
    .replace(/\/+$/, '');
  if (!trimmed) return 'http://localhost:5000/api/v1';
  if (trimmed.endsWith('/api/v1')) return trimmed;
  if (trimmed.endsWith('/api')) return `${trimmed}/v1`;
  if (!/(^|\/)api(\/|$)/.test(trimmed)) return `${trimmed}/api/v1`;
  return trimmed;
}

const api = axios.create({
  baseURL: normalizeApiBaseUrl(import.meta.env.VITE_API_URL),
});

api.interceptors.request.use((config) => {
  if (typeof config.url === 'string') {
    if (config.url.startsWith('/uploads/')) {
      config.baseURL = '';
    } else {
      config.url = config.url.replace(/^\/api\/v1(?=\/)/, '');
    }
  }
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function getApiError(error, fallback = 'Terjadi kesalahan. Coba lagi.') {
  if (error?.response?.data?.error) return error.response.data.error;
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.response?.status === 413) {
    return 'Ukuran file melebihi batas server (maks 4 MB). Kompres file lalu coba lagi.';
  }
  if (error?.code === 'ECONNABORTED') return 'Permintaan melewati batas waktu.';
  if (!error?.response) return 'Tidak dapat terhubung ke server. Pastikan backend berjalan.';
  return fallback;
}

export function saveAdminSession(token, admin) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(ADMIN_KEY, JSON.stringify(admin));
}

export function clearAdminSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ADMIN_KEY);
}

export function getAssetUrl(value) {
  if (!value) return '';
  let resolved;
  if (/^https?:\/\//i.test(value)) {
    resolved = value;
  } else {
    const base = api.defaults.baseURL || '';
    const origin = base.replace(/\/api(?:\/v1)?\/?$/, '');
    resolved = `${origin}${value.startsWith('/') ? '' : '/'}${value}`;
  }
  return resolved;
}

export function parseTicketLookupInput(rawValue) {
  const raw = String(rawValue ?? '').trim();
  if (raw.includes('?') || /^https?:\/\//i.test(raw)) {
    try {
      const url = /^https?:\/\//i.test(raw)
        ? new URL(raw)
        : new URL(raw, 'https://placeholder.local');
      const kode = String(url.searchParams.get('kode') || '').trim().toUpperCase();
      if (kode) return { kode };
    } catch {
      // Abaikan URL tidak valid dan gunakan input apa adanya.
    }
  }
  return { kode: raw.toUpperCase() };
}

export function getAdminSession() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  try {
    return { token, admin: JSON.parse(localStorage.getItem(ADMIN_KEY) || 'null') };
  } catch {
    return { token, admin: null };
  }
}

export default api;
