// Resolves the NestJS API URL at request time.
// In Vercel Services mode (runtime in functions / `vercel dev`), API_INTERNAL_URL is injected by the binding.
// During builds (SSG) or standalone local `pnpm dev`, it falls back to NEXT_PUBLIC_API_URL or localhost.
function apiBase(): string {
  const bound = process.env.API_INTERNAL_URL?.trim();
  if (bound) {
    return new URL("api/v1", bound.endsWith("/") ? bound : `${bound}/`).toString().replace(/\/+$/, "");
  }
  return (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1").replace(/\/+$/, "");
}

function apiUrl(path: string): string {
  return `${apiBase()}/${path.replace(/^\/+/, "")}`;
}

// Tagged fetch: the NestJS API calls /api/revalidate?tag=... after each change,
// which invalidates these caches. `revalidate` is only a safety net.
async function get<T>(path: string, tag: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(apiUrl(path), { next: { tags: [tag], revalidate: 3600 } });
    if (!res.ok) throw new Error(`API ${path} ${res.status}`);
    return (await res.json()) as T;
  } catch (e) {
    console.error(e);
    return fallback; // never take the whole page down because the API is unreachable
  }
}

async function getOne<T>(path: string, tag: string): Promise<T | null> {
  try {
    const res = await fetch(apiUrl(path), { next: { tags: [tag], revalidate: 3600 } });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`API ${path} ${res.status}`);
    return (await res.json()) as T;
  } catch (e) {
    console.error(e);
    return null;
  }
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? process.env.WEB_URL ?? "http://localhost:3000").split(",")[0].trim().replace(/\/+$/, "");

export const api = {
  destination: (slug: string) => getOne<any>(`/destinations/${encodeURIComponent(slug)}`, "destinations"),
  tour: (slug: string) => getOne<any>(`/tours/${encodeURIComponent(slug)}`, "tours"),
  profile: () => get<any>("/profile", "profile", null),
  destinations: () => get<any[]>("/destinations", "destinations", []),
  tours: () => get<any[]>("/tours", "tours", []),
  gallery: () => get<any[]>("/gallery", "gallery", []),
  reviews: () => get<any[]>("/reviews", "reviews", []),
  get base() { return apiBase(); },
};
