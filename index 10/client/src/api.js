const BASE_URL = 'http://localhost:3000/api';

export function getToken() {
  return localStorage.getItem('token');
}

export async function apiFetch(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const token = getToken();
  if (token) headers.Authorization = 'Bearer ' + token;

  const res  = await fetch(BASE_URL + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.error || 'Request failed');
    err.status = res.status;      // lets callers detect 401 and log out
    throw err;
  }
  return data;
}