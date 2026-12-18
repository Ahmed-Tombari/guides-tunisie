import { timingSafeEqual } from "crypto";

// Constant-time comparison; an unset secret never matches (so a missing env var fails closed).
export function secretOk(given: unknown, expected: string | undefined) {
  if (!expected || typeof given !== "string") return false;
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
