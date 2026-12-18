import { BadRequestException, ConflictException } from "@nestjs/common";

export const LANGS = ["fr", "en", "de", "ar"] as const;

// fr/en/de addresses stay plain ASCII (transliterate: "über" -> "ueber"); Arabic addresses may use Arabic letters.
const ASCII_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ARABIC_RE = /^[\p{Script=Arabic}\p{N}]+(?:-[\p{Script=Arabic}\p{N}]+)*$/u;

// Validates the { fr, en, de, ar } object. Empty entries are allowed (they fall back to the canonical slug).
export function cleanSlugs(v: unknown): Record<string, string> {
  if (v === null || v === undefined) return {};
  if (typeof v !== "object" || Array.isArray(v)) throw new BadRequestException("slugs must be an object with fr/en/de/ar");
  const out: Record<string, string> = {};
  for (const l of LANGS) {
    const raw = (v as any)[l];
    const s = typeof raw === "string" ? raw.trim().normalize("NFC") : "";
    if (!s) { out[l] = ""; continue; }
    if (s.length > 80) throw new BadRequestException(`Address (${l}) is too long`);
    const ok = l === "ar" ? ARABIC_RE.test(s) : ASCII_RE.test(s);
    if (!ok) throw new BadRequestException(
      l === "ar"
        ? "Arabic address: Arabic letters, digits and hyphens only"
        : `Address (${l}): lowercase letters a–z, digits and hyphens only (write "ue" for ü, "e" for é)`
    );
    out[l] = s;
  }
  return out;
}

// Every identifier a row answers to: its permanent slug plus any per-language address.
export const identifiers = (slug?: string, slugs?: Record<string, string>) =>
  [...new Set([slug, ...Object.values(slugs ?? {})].filter((x): x is string => !!x))];

// Prisma filter that matches a row by its permanent slug OR any per-language address.
export const slugWhere = (slug: string) => ({
  OR: [{ slug }, ...LANGS.map((l) => ({ slugs: { path: [l], equals: slug } }))],
});

// All identifiers must be unique across rows, whatever the language, so a lookup by address is never ambiguous.
export async function assertSlugsFree(model: any, candidates: string[], excludeId?: string) {
  for (const c of candidates) {
    const clash = await model.findFirst({
      where: { ...(excludeId ? { id: { not: excludeId } } : {}), ...slugWhere(c) },
      select: { id: true },
    });
    if (clash) throw new ConflictException(`The address "${c}" is already used by another item`);
  }
}
