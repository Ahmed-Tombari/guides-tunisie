import { BadRequestException, HttpException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";
import { PrismaService } from "../prisma/prisma.service";
import { EmailService } from "../common/email.service";
import { RevalidateService } from "../common/revalidate.service";
import { linkMail } from "../common/email.templates";
import { str } from "../common/pick";

const LOCALES = ["ar", "fr", "en", "de"];
const GENERIC = "Invalid credentials or account temporarily locked";
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const EMAIL_RE = /^\S+@\S+\.\S+$/;
const TTL = { VERIFY: 24 * 3600e3, RESET: 3600e3 } as const;

const publicUser = (u: any) => ({
  id: u.id, name: u.name, email: u.email, country: u.country, phone: u.phone, locale: u.locale, verified: u.verified,
});

@Injectable()
export class AccountService {
  constructor(private prisma: PrismaService, private jwt: JwtService, private mail: EmailService, private reval: RevalidateService) {}

  sessionToken(u: { id: string; tokenVersion: number }) {
    return this.jwt.sign({ sub: u.id, v: u.tokenVersion, typ: "visitor" }, { expiresIn: "14d" });
  }

  private webUrl() { return (process.env.WEB_URL ?? "http://localhost:3000").split(",")[0]; }

  // Returns the raw token (emailed) — only its hash is stored. Max 3 per user per kind per hour.
  private async issue(userId: string, kind: "VERIFY" | "RESET"): Promise<string | null> {
    const recent = await this.prisma.db.emailToken.count({ where: { userId, kind, createdAt: { gte: new Date(Date.now() - 3600e3) } } });
    if (recent >= 3) return null;
    const raw = randomBytes(32).toString("base64url");
    await this.prisma.db.emailToken.create({ data: { userId, kind, tokenHash: sha(raw), expiresAt: new Date(Date.now() + TTL[kind]) } });
    return raw;
  }

  async sendVerification(u: any) {
    const raw = await this.issue(u.id, "VERIFY");
    if (raw) await this.mail.send(linkMail("verify", u, `${this.webUrl()}/${LOCALES.includes(u.locale) ? u.locale : "fr"}/verify-email?token=${raw}`));
  }

  // Same answer whether or not the address is already registered: no account enumeration.
  async register(b: any) {
    if (b?.website) return { ok: true }; // honeypot
    const name = str(b?.name, 100), email = str(b?.email, 200)?.toLowerCase();
    const password = typeof b?.password === "string" ? b.password : "";
    if (!name || name.length < 2) throw new BadRequestException("Please enter your name");
    if (!email || !EMAIL_RE.test(email)) throw new BadRequestException("Please enter a valid email address");
    if (password.length < 10 || password.length > 128) throw new BadRequestException("Password must be 10 to 128 characters");

    const hourAgo = new Date(Date.now() - 3600e3);
    if ((await this.prisma.db.user.count({ where: { createdAt: { gte: hourAgo } } })) >= 20)
      throw new HttpException("Too many sign-ups right now. Please try again later.", 429);

    const existing = await this.prisma.db.user.findUnique({ where: { email } });
    if (existing) {
      if (existing.role === "VISITOR" && !existing.verified) await this.sendVerification(existing);
      return { ok: true };
    }
    const user = await this.prisma.db.user.create({
      data: {
        name, email, role: "VISITOR", password: await bcrypt.hash(password, 12),
        country: str(b.country, 80) ?? null, locale: LOCALES.includes(b.locale) ? b.locale : "fr",
      },
    });
    await this.sendVerification(user);
    return { ok: true };
  }

  private async recordFailure(u: any) {
    const n = u.failedLogins + 1;
    await this.prisma.db.user.update({
      where: { id: u.id },
      data: n >= 5 ? { failedLogins: 0, lockedUntil: new Date(Date.now() + 15 * 60_000) } : { failedLogins: n },
    });
  }

  async login(email: unknown, password: unknown) {
    const u = await this.prisma.db.user.findUnique({ where: { email: String(email ?? "").toLowerCase() } });
    const locked = !!u?.lockedUntil && u.lockedUntil > new Date();
    const ok = await bcrypt.compare(String(password ?? ""), u?.password ?? DUMMY_HASH);
    if (!u || u.role !== "VISITOR" || locked || !ok) {
      if (u && u.role === "VISITOR" && !locked) await this.recordFailure(u);
      throw new UnauthorizedException(GENERIC);
    }
    await this.prisma.db.user.update({ where: { id: u.id }, data: { failedLogins: 0, lockedUntil: null } });
    return u;
  }

  async verifyEmail(token: unknown) {
    const row = typeof token === "string" && token.length >= 20
      ? await this.prisma.db.emailToken.findUnique({ where: { tokenHash: sha(token) }, include: { user: true } }) : null;
    if (!row || row.kind !== "VERIFY") throw new BadRequestException("This link is invalid or has expired");
    if (row.usedAt) { // idempotent: a mail scanner or double click must not turn a success into an error
      if (row.user.verified) return { ok: true };
      throw new BadRequestException("This link is invalid or has expired");
    }
    if (row.expiresAt < new Date()) throw new BadRequestException("This link is invalid or has expired");
    await this.prisma.db.user.update({ where: { id: row.userId }, data: { verified: true } });
    await this.prisma.db.emailToken.update({ where: { id: row.id }, data: { usedAt: new Date() } });
    return { ok: true };
  }

  async forgotPassword(email: unknown) {
    const u = typeof email === "string" ? await this.prisma.db.user.findUnique({ where: { email: email.trim().toLowerCase() } }) : null;
    if (u && u.role === "VISITOR") {
      const raw = await this.issue(u.id, "RESET");
      if (raw) await this.mail.send(linkMail("reset", u, `${this.webUrl()}/${LOCALES.includes(u.locale) ? u.locale : "fr"}/reset-password?token=${raw}`));
    }
    return { ok: true };
  }

  async resetPassword(token: unknown, password: unknown) {
    if (typeof password !== "string" || password.length < 10 || password.length > 128)
      throw new BadRequestException("Password must be 10 to 128 characters");
    const row = typeof token === "string" && token.length >= 20
      ? await this.prisma.db.emailToken.findUnique({ where: { tokenHash: sha(token) } }) : null;
    if (!row || row.kind !== "RESET" || row.usedAt || row.expiresAt < new Date())
      throw new BadRequestException("This link is invalid or has expired");
    await this.prisma.db.user.update({
      where: { id: row.userId },
      data: { password: await bcrypt.hash(password, 12), tokenVersion: { increment: 1 }, failedLogins: 0, lockedUntil: null, verified: true },
    });
    await this.prisma.db.emailToken.updateMany({ where: { userId: row.userId, kind: "RESET", usedAt: null }, data: { usedAt: new Date() } });
    return { ok: true };
  }

  me(u: any) { return publicUser(u); }

  async updateMe(u: any, b: any) {
    const data: any = {};
    if ("name" in (b ?? {})) { const n = str(b.name, 100); if (!n || n.length < 2) throw new BadRequestException("Please enter your name"); data.name = n; }
    if ("country" in (b ?? {})) data.country = str(b.country, 80) ?? null;
    if ("phone" in (b ?? {})) data.phone = str(b.phone, 40) ?? null;
    if ("locale" in (b ?? {})) { if (!LOCALES.includes(b.locale)) throw new BadRequestException("Invalid language"); data.locale = b.locale; }
    return publicUser(await this.prisma.db.user.update({ where: { id: u.id }, data }));
  }

  async resendVerification(u: any) {
    if (!u.verified) await this.sendVerification(u);
    return { ok: true };
  }

  myReviews(u: any) {
    return this.prisma.db.review.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" } });
  }

  // GDPR-style access: everything we hold about this person.
  async exportData(u: any) {
    const [reviews, contacts, calls] = await Promise.all([
      this.prisma.db.review.findMany({ where: { userId: u.id } }),
      this.prisma.db.contactRequest.findMany({ where: { email: u.email } }),
      this.prisma.db.callRequest.findMany({ where: { email: u.email } }),
    ]);
    return { exportedAt: new Date().toISOString(), account: publicUser(u), reviews, contactRequests: contacts, callRequests: calls };
  }

  // Deletes the account and the person's reviews. Contact/call requests are business records and stay
  // until the retention period ends (see privacy policy).
  async deleteMe(u: any, password: unknown) {
    if (typeof password !== "string" || !(await bcrypt.compare(password, u.password))) {
      await this.recordFailure(u);
      throw new UnauthorizedException("Password is incorrect");
    }
    await this.prisma.db.review.deleteMany({ where: { userId: u.id } });
    await this.prisma.db.user.delete({ where: { id: u.id } }); // email tokens cascade
    await this.reval.revalidate("reviews");
    return { ok: true };
  }
}
