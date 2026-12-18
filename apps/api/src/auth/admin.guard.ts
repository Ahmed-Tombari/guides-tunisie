import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import { COOKIE, getCookie } from "../common/cookies";

export const STAFF = ["SUPER_ADMIN", "EDITOR", "MODERATOR"];

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private jwt: JwtService, private prisma: PrismaService, private reflector: Reflector) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const token = getCookie(req.headers.cookie, COOKIE);
    if (!token) throw new UnauthorizedException();

    // CSRF: a custom header cannot be added by a cross-site form or image, and CORS blocks cross-site fetch.
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.headers["x-gt-csrf"] !== "1")
      throw new ForbiddenException("Missing CSRF header");

    let payload: any;
    try { payload = this.jwt.verify(token); } catch { throw new UnauthorizedException(); }
    if (payload.typ !== "admin") throw new UnauthorizedException(); // a visitor token is never an admin token

    // Checked against the database on every request so that revoking sessions or demoting a user is immediate.
    const user = await this.prisma.db.user.findUnique({ where: { id: payload.sub } });
    if (!user || user.tokenVersion !== payload.v || !STAFF.includes(user.role)) throw new UnauthorizedException();

    const allowed = this.reflector.getAllAndOverride<string[]>("roles", [ctx.getHandler(), ctx.getClass()]) ?? [];
    if (user.role !== "SUPER_ADMIN" && !allowed.includes(user.role)) throw new ForbiddenException("Not allowed for your role");

    req.user = { sub: user.id, email: user.email, role: user.role };
    return true;
  }
}
