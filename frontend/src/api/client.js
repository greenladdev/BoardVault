const BASE = '/api';

let handleSessionEnd = null;

/** Call the handler whenever the server says a login is needed. Returns a function that removes it. */
export function onSessionEnd(handler) {
  handleSessionEnd = handler;
  return () => { handleSessionEnd = null; };
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) {
    const err = new Error(data?.error ?? `Request failed: ${res.status}`);
    err.status = res.status;
    err.code = data?.code;
    // Other 401s, such as a wrong password, don't mean the session has ended.
    if (err.code === 'SESSION_REQUIRED') handleSessionEnd?.();
    throw err;
  }
  return data;
}

export const api = {
  session: {
    get: () => request('/session'),
    login: (password) => request('/session', { method: 'POST', body: JSON.stringify({ password }) }),
    logout: () => request('/session', { method: 'DELETE' }),
  },
  games: {
    list: () => request('/games'),
    add: (bggId) => request('/games', { method: 'POST', body: JSON.stringify({ bggId }) }),
    refresh: () => request('/games/refresh', { method: 'POST' }),
    delete: (id) => request(`/games/${id}`, { method: 'DELETE' }),
  },
  bgg: {
    status: () => request('/bgg/status'),
    login: (username, password) =>
      request('/bgg/auth', { method: 'POST', body: JSON.stringify({ username, password }) }),
    logout: () => request('/bgg/auth', { method: 'DELETE' }),
    search: (q) => request(`/bgg/search?q=${encodeURIComponent(q)}`),
    details: (id) => request(`/bgg/details/${id}`),
  },
};
