// Visitor calls go through the same-origin /backend proxy so the session cookie belongs to the site itself.
export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }

export async function backendFetch(path: string, init: RequestInit = {}) {
  const res = await fetch(`/backend${path}`, {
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
