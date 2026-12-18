// All admin calls go through the same-origin /backend proxy (see next.config.mjs).
// The session is an HttpOnly cookie: this code never sees or stores any token.
export const BASE = "/backend";

export class SessionExpired extends Error {}

export async function adminFetch(path: string, init: RequestInit = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", "x-gt-csrf": "1", ...(init.headers ?? {}) },
  });
  if (res.status === 401) throw new SessionExpired();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const m = Array.isArray(data?.message) ? data.message.join(", ") : data?.message;
    throw new Error(m || `Request failed (${res.status})`);
  }
  return data;
}
