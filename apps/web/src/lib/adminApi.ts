// All admin calls go to the same-origin /api/v1 prefix (routed to the `api` service by root vercel.json,
// or proxied by next.config.mjs during standalone local `pnpm dev`).
// The session is an HttpOnly cookie: this code never sees or stores any token.
export const BASE = "/api/v1";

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
