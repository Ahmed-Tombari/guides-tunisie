import { BadRequestException, ConflictException } from "@nestjs/common";
import { cleanSlugs } from "./slugs";

const LOCALES = ["fr", "en", "de", "ar"];
const STATUSES = ["DRAFT", "PUBLISHED", "HIDDEN"];
const I18N_KEYS = ["name", "title", "summary", "description", "heroLead", "about", "alt", "caption", "body"];
const CONSENTS = ["NOT_REQUIRED", "OBTAINED", "PENDING", "DENIED"];
const INT_KEYS = ["fromPrice", "price", "order", "years"];
const URL_KEYS = ["image", "photo", "url"];
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Cleans and validates an admin payload that already went through pick().
export function normalize(data: any, { creating }: { creating: boolean }) {
  const out: any = { ...data };

  if ("slug" in out || creating) {
    if (typeof out.slug !== "string" || !SLUG_RE.test(out.slug) || out.slug.length > 80)
      throw new BadRequestException("slug must be lowercase letters, digits and hyphens");
  }
  if ("slugs" in out) out.slugs = cleanSlugs(out.slugs);
  if ("destinationId" in out) {
    if (out.destinationId === "" || out.destinationId === null) out.destinationId = null;
    else if (typeof out.destinationId !== "string" || !/^[a-z0-9]{20,40}$/i.test(out.destinationId)) throw new BadRequestException("invalid destination");
  }
  for (const k of I18N_KEYS) {
    if (!(k in out) || out[k] === null) continue;
    const v = out[k];
    if (typeof v !== "object" || Array.isArray(v)) throw new BadRequestException(`${k} must be an object with fr/en/de/ar`);
    const clean: any = {};
    for (const l of LOCALES) clean[l] = typeof v[l] === "string" ? v[l].trim().slice(0, k === "body" ? 30000 : 5000) : "";
    out[k] = clean;
  }
  // Required translatable fields need at least French (the default language).
  for (const k of ["name", "title", "summary", "alt"]) {
    if (k in out && !out[k].fr) throw new BadRequestException(`${k}: French text is required`);
  }
  for (const k of INT_KEYS) {
    if (!(k in out)) continue;
    const n = Number(out[k]);
    if (!Number.isInteger(n) || n < 0 || n > 1_000_000) throw new BadRequestException(`${k} must be a whole number ≥ 0`);
    out[k] = n;
  }
  if ("status" in out && !STATUSES.includes(out.status)) throw new BadRequestException("invalid status");
  if ("featured" in out) out.featured = Boolean(out.featured);
  for (const k of URL_KEYS) {
    if (!(k in out) || out[k] === null || out[k] === "") continue;
    if (typeof out[k] !== "string" || !/^https:\/\//i.test(out[k])) throw new BadRequestException(`${k} must be an https URL`);
  }
  if ("languages" in out) {
    if (!Array.isArray(out.languages)) throw new BadRequestException("languages must be a list");
    out.languages = out.languages.filter((x: any) => typeof x === "string" && x.trim()).map((x: string) => x.trim().slice(0, 40));
  }
  for (const k of ["region", "destination", "duration", "groupSize", "currency", "fullName", "email", "phone", "whatsapp"]) {
    if (k in out) out[k] = typeof out[k] === "string" ? out[k].trim().slice(0, 200) : "";
  }
  if ("consent" in out && !CONSENTS.includes(out.consent)) throw new BadRequestException("invalid consent status");
  if ("takenAt" in out) {
    if (!out.takenAt) out.takenAt = null;
    else {
      const d = new Date(out.takenAt);
      if (isNaN(d.getTime()) || d.getFullYear() < 1990 || d > new Date(Date.now() + 864e5)) throw new BadRequestException("takenAt must be a valid past date");
      out.takenAt = d;
    }
  }
  if ("credit" in out) out.credit = typeof out.credit === "string" ? out.credit.trim().slice(0, 120) || null : null;
  if ("currency" in out && !["EUR", "USD", "TND"].includes(out.currency)) throw new BadRequestException("invalid currency");
  return out;
}

// Prisma unique-constraint violation -> 409 instead of a 500.
export function rethrow(e: any): never {
  if (e?.code === "P2002") throw new ConflictException("That slug is already in use");
  if (e?.code === "P2003") throw new BadRequestException("That destination does not exist");
  if (e?.code === "P2025") throw new BadRequestException("Record not found");
  if (e?.name === "PrismaClientValidationError") throw new BadRequestException("Some required fields are missing or invalid");
  throw e;
}
