// Keep only whitelisted keys so admin PATCH/POST bodies can't write arbitrary columns.
export function pick<T extends object>(src: any, keys: (keyof T & string)[]): Partial<T> {
  const out: any = {};
  if (!src || typeof src !== "object") return out;
  for (const k of keys) if (src[k] !== undefined) out[k] = src[k];
  return out;
}

export const str = (v: any, max = 2000) =>
  typeof v === "string" ? v.trim().slice(0, max) : undefined;
