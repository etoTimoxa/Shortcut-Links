import { AUTH_KEY, AUTH_EXPIRY_KEY, AUTH_DURATION_MS } from '../constants';

function getToken() {
  const expiry = sessionStorage.getItem(AUTH_EXPIRY_KEY);
  if (expiry && Date.now() > parseInt(expiry)) {
    sessionStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(AUTH_EXPIRY_KEY);
    return null;
  }
  return sessionStorage.getItem(AUTH_KEY);
}

export function setAuth(password) {
  sessionStorage.setItem(AUTH_KEY, password);
  sessionStorage.setItem(AUTH_EXPIRY_KEY, String(Date.now() + AUTH_DURATION_MS));
}

export function clearAuth() {
  sessionStorage.removeItem(AUTH_KEY);
  sessionStorage.removeItem(AUTH_EXPIRY_KEY);
}

export function isAuthenticated() {
  return !!getToken();
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(path, { ...options, headers });
  if (res.status === 401 || res.status === 403) {
    clearAuth();
    window.location.href = '/admin/login';
    throw new Error('Unauthorized');
  }
  const data = res.headers.get('content-type')?.includes('json') ? await res.json() : null;
  if (!res.ok) throw new Error(data?.error || `Ошибка ${res.status}`);
  return data;
}

export const api = {
  login: async (password) => {
    const res = await fetch('/api/stats', {
      headers: { Authorization: `Bearer ${password}` },
    });
    if (!res.ok) throw new Error('Неверный пароль');
    setAuth(password);
  },

  getStats: () => request('/api/stats'),
  getSettings: () => request('/api/settings'),
  updateSettings: (data) => request('/api/settings', { method: 'PUT', body: JSON.stringify(data) }),
  clearStats: () => request('/api/settings/clear-stats', { method: 'POST' }),

  getShortcuts: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/api/shortcuts?${q}`);
  },
  getShortcut: (id) => request(`/api/shortcuts/${id}`),
  createShortcut: (data) => request('/api/shortcuts', { method: 'POST', body: JSON.stringify(data) }),
  updateShortcut: (id, data) => request(`/api/shortcuts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteShortcut: (id, hard = false) => request(`/api/shortcuts/${id}?hard=${hard}`, { method: 'DELETE' }),
  batchCreate: (items) => request('/api/shortcuts/batch', { method: 'POST', body: JSON.stringify(items) }),
  checkSlug: (slug) => request(`/api/slug/check/${encodeURIComponent(slug)}`),
  exportCsv: () => {
    const token = getToken();
    window.open(`/api/export?token=${encodeURIComponent(token)}`, '_blank');
  },
};

// Fix export to use auth header via fetch
api.exportCsv = async () => {
  const token = getToken();
  const res = await fetch('/api/export', { headers: { Authorization: `Bearer ${token}` } });
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'shortcuts.csv';
  a.click();
  URL.revokeObjectURL(url);
};

export function getShortUrl(baseDomain, slug) {
  const domain = baseDomain.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return `${domain}/${slug}`;
}

export function copyToClipboard(text) {
  return navigator.clipboard.writeText(text);
}
