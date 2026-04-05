const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
const TOKEN_KEY = 'finance_dashboard_token';

function buildUrl(path, params = {}) {
  const url = new URL(path.startsWith('http') ? path : `${API_BASE}${path}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  });
  return url.toString();
}

function parseJson(response) {
  if (response.status === 204) return null;
  return response.json().then((body) => {
    if (!response.ok) {
      const error = new Error(body?.error || 'Request failed');
      error.status = response.status;
      throw error;
    }
    return body;
  });
}

export function getToken() {
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}

export async function authFetch(path, options = {}) {
  const token = getToken();
  if (!token) {
    const err = new Error('Unauthorized');
    err.status = 401;
    throw err;
  }

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
    ...(options.headers || {})
  };

  const response = await fetch(buildUrl(path), {
    ...options,
    headers,
  });
  return parseJson(response);
}

export async function login(email, password) {
  const response = await fetch(buildUrl('/api/auth/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseJson(response);
}

export async function getMe() {
  return authFetch('/api/auth/me');
}

export async function fetchDashboardSummary(params = {}) {
  return authFetch('/api/dashboard/summary', { method: 'GET' });
}

export async function fetchDashboardByCategory(params = {}) {
  const query = new URLSearchParams(params).toString();
  return authFetch(`/api/dashboard/by-category?${query}`, { method: 'GET' });
}

export async function fetchDashboardMonthlyTrend(months = 12) {
  return authFetch(`/api/dashboard/monthly-trend?months=${months}`, { method: 'GET' });
}

export async function fetchDashboardWeeklyTrend(weeks = 8) {
  return authFetch(`/api/dashboard/weekly-trend?weeks=${weeks}`, { method: 'GET' });
}

export async function fetchDashboardRecent(limit = 10) {
  return authFetch(`/api/dashboard/recent?limit=${limit}`, { method: 'GET' });
}

export async function fetchRecords(params = {}) {
  const query = new URLSearchParams(params).toString();
  return authFetch(`/api/records?${query}`, { method: 'GET' });
}

export async function fetchRecord(id) {
  return authFetch(`/api/records/${id}`, { method: 'GET' });
}

export async function createRecord(payload) {
  return authFetch('/api/records', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updateRecord(id, payload) {
  return authFetch(`/api/records/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
}

export async function deleteRecord(id) {
  return authFetch(`/api/records/${id}`, { method: 'DELETE' });
}

export async function fetchUsers() {
  return authFetch('/api/users', { method: 'GET' });
}

export async function createUser(payload) {
  return authFetch('/api/users', { method: 'POST', body: JSON.stringify(payload) });
}

export async function deactivateUser(id) {
  return authFetch(`/api/users/${id}`, { method: 'DELETE' });
}
