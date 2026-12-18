import { BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { STAFF } from "./admin.guard";
import { decrypt, encrypt, newSecret, otpauthUri, verifyTotp } from "../common/totp";

const GENERIC = "Invalid credentials or account temporarily locked";
const LOCK_AFTER = 5;
const LOCK_MINUTES = 15;
// Compared when the email is unknown, so response time doesn't reveal which accounts exist.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService, private audit: AuditService) {}

  // ---- staff ----
  sessionToken(user: { id: string; tokenVersion: number }) {
    return this.jwt.sign({ sub: user.id, v: user.tokenVersion, typ: "admin" }, { expiresIn: "8h" });
  }

  private async recordFailure(user: any) {
    const n = user.failedLogins + 1;
    await this.prisma.db.user.update({
      where: { id: user.id },
      data: n >= LOCK_AFTER ? { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) } : { failedLogins: n },
    });
  }

  async adminLogin(email: string, password: string, code: string | undefined, ip: string) {
    const user = await this.prisma.db.user.findUnique({ where: { email: String(email ?? "").toLowerCase() } });
    const staff = !!user && STAFF.includes(user.role);
    const locked = !!user?.lockedUntil && user.lockedUntil > new Date();
    const passOk = await bcrypt.compare(String(password ?? ""), user?.password ?? DUMMY_HASH);

    const fail = async (): Promise<never> => {
      if (user && staff && !locked) await this.recordFailure(user);
      await this.audit.log({ userId: user?.id, userEmail: user?.email ?? String(email ?? "").slice(0, 120), action: "LOGIN_FAILED", entity: "auth", ip, ok: false });
      throw new UnauthorizedException(GENERIC); // same message for unknown user, wrong password and lockout
    };

    if (!user || !staff || locked || !passOk) return fail();

    if (user.totpEnabled) {
      if (!code) throw new UnauthorizedException("TOTP_REQUIRED");
      const step = verifyTotp(decrypt(user.totpSecret!), String(code).trim(), user.totpLastStep);
      if (step === null) return fail();
      await this.prisma.db.user.update({ where: { id: user.id }, data: { totpLastStep: step } });
    }

    await this.prisma.db.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null } });
    await this.audit.log({ userId: user.id, userEmail: user.email, action: "LOGIN", entity: "auth", ip });
    return user;
  }

  profileOf(u: any) {
    return { id: u.id, name: u.name, email: u.email, role: u.role, totpEnabled: u.totpEnabled };
  }

  async me(id: string) {
    const u = await this.prisma.db.user.findUnique({ where: { id } });
    if (!u) throw new UnauthorizedException();
    return this.profileOf(u);
  }

  async changePassword(id: string, current: unknown, next: unknown, ip: string) {
    const u = await this.prisma.db.user.findUnique({ where: { id } });
    if (!u) throw new UnauthorizedException();
    if (typeof next !== "string" || next.length < 12 || next.length > 128)
      throw new BadRequestException("New password must be 12 to 128 characters");
    if (typeof current !== "string" || !(await bcrypt.compare(current, u.password))) {
      await this.recordFailure(u);
      throw new UnauthorizedException("Current password is incorrect");
    }
    if (current === next) throw new BadRequestException("New password must be different");
    // Bumping tokenVersion signs out every other device immediately.
    const updated = await this.prisma.db.user.update({
      where: { id }, data: { password: await bcrypt.hash(next, 12), tokenVersion: { increment: 1 } },
    });
    await this.audit.log({ userId: id, userEmail: u.email, action: "PASSWORD_CHANGED", entity: "auth", ip });
    return updated;
  }

  async logoutEverywhere(id: string, ip: string) {
    const u = await this.prisma.db.user.update({ where: { id }, data: { tokenVersion: { increment: 1 } } });
    await this.audit.log({ userId: id, userEmail: u.email, action: "LOGOUT_ALL", entity: "auth", ip });
  }

  async totpSetup(id: string) {
    const u = await this.prisma.db.user.findUnique({ where: { id } });
    if (!u) throw new UnauthorizedException();
    if (u.totpEnabled) throw new BadRequestException("Two-factor authentication is already enabled");
    const secret = newSecret();
    await this.prisma.db.user.update({ where: { id }, data: { totpSecret: encrypt(secret), totpEnabled: false, totpLastStep: null } });
    return { secret, uri: otpauthUri(secret, u.email) };
  }

  async totpEnable(id: string, code: unknown, ip: string) {
    const u = await this.prisma.db.user.findUnique({ where: { id } });
    if (!u || !u.totpSecret || u.totpEnabled) throw new BadRequestException("Start the setup first");
    const step = verifyTotp(decrypt(u.totpSecret), String(code ?? ""), null);
    if (step === null) throw new BadRequestException("That code is not valid. Check your phone's clock and try again.");
    await this.prisma.db.user.update({ where: { id }, data: { totpEnabled: true, totpLastStep: step } });
    await this.audit.log({ userId: id, userEmail: u.email, action: "2FA_ENABLED", entity: "auth", ip });
  }

  async totpDisable(id: string, password: unknown, code: unknown, ip: string) {
    const u = await this.prisma.db.user.findUnique({ where: { id } });
    if (!u || !u.totpEnabled) throw new BadRequestException("Two-factor authentication is not enabled");
    if (typeof password !== "string" || !(await bcrypt.compare(password, u.password))) {
      await this.recordFailure(u);
      throw new UnauthorizedException("Password is incorrect");
    }
    if (verifyTotp(decrypt(u.totpSecret!), String(code ?? ""), u.totpLastStep) === null) throw new BadRequestException("Invalid code");
    await this.prisma.db.user.update({ where: { id }, data: { totpEnabled: false, totpSecret: null, totpLastStep: null } });
    await this.audit.log({ userId: id, userEmail: u.email, action: "2FA_DISABLED", entity: "auth", ip });
  }
}
