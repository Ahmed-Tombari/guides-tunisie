// Visitor calls go to the same-origin /api/v1 prefix (routed to the `api` service by root vercel.json,
// or proxied by next.config.mjs during standalone local `pnpm dev`) so the session cookie belongs to the site itself.
export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }

export async function backendFetch(path: string, init: RequestInit = {}) {
  const res = await fetch(`/api/v1${path}`, {
    ...init, credentials: "same-origin",
    headers: { "Content-Type": "application/json", "x-gt-csrf": "1", ...(init.headers ?? {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const m = Array.isArray(data?.message) ? data.message.join(", ") : data?.message;
    throw new ApiError(res.status, m || `Request failed (${res.status})`);
  }
  return data;
}

export const accountFetch = (path: string, init: RequestInit = {}) => backendFetch(`/account${path}`, init);
