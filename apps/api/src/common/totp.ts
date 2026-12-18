import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "crypto";

const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Encode(buf: Buffer) {
  let bits = 0, val = 0, out = "";
  for (const b of buf) {
    val = (val << 8) | b; bits += 8;
    while (bits >= 5) { out += ALPHA[(val >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += ALPHA[(val << (5 - bits)) & 31];
  return out;
}

export function base32Decode(s: string) {
  let bits = 0, val = 0; const out: number[] = [];
  for (const ch of s.replace(/=+$/, "").toUpperCase()) {
    const i = ALPHA.indexOf(ch);
    if (i < 0) throw new Error("bad base32");
    val = (val << 5) | i; bits += 5;
    if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(out);
}

// RFC 4226 / 6238 (SHA-1, 6 digits, 30 s)
export function hotp(secret: Buffer, counter: number) {
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(counter));
  const h = createHmac("sha1", secret).update(msg).digest();
  const o = h[19] & 15;
  const code = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(code % 1_000_000).padStart(6, "0");
}

const safeEq = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Returns the accepted time-step, or null. Steps <= lastStep are refused so a code works only once.
export function verifyTotp(secretB32: string, code: string, lastStep?: number | null, now = Date.now()): number | null {
  if (!/^\d{6}$/.test(code)) return null;
  const secret = base32Decode(secretB32), step = Math.floor(now / 30000);
  for (const d of [-1, 0, 1]) {
    const s = step + d;
    if (lastStep != null && s <= lastStep) continue;
    if (safeEq(hotp(secret, s), code)) return s;
  }
  return null;
}

export const newSecret = () => base32Encode(randomBytes(20));

export const otpauthUri = (secretB32: string, email: string) =>
  `otpauth://totp/Walid%20Chabbani:${encodeURIComponent(email)}?secret=${secretB32}&issuer=Walid%20Chabbani&algorithm=SHA1&digits=6&period=30`;

// Secrets are encrypted at rest, so a database leak alone does not hand out second factors.
const key = () => createHash("sha256").update(process.env.TOTP_ENCRYPTION_KEY ?? process.env.JWT_SECRET ?? "dev-only-key").digest();

export function encrypt(plain: string) {
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", key(), iv);
  const ct = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), ct]).toString("base64");
}

export function decrypt(blob: string) {
  const b = Buffer.from(blob, "base64");
  const d = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28));
  return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
}
