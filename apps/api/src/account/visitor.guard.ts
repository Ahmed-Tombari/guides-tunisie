import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import { getCookie } from "../common/cookies";

export const VISITOR_COOKIE = "gt_visitor";

@Injectable()
export class VisitorGuard implements CanActivate {
  constructor(private jwt: JwtService, private prisma: PrismaService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const token = getCookie(req.headers.cookie, VISITOR_COOKIE);
    if (!token) throw new UnauthorizedException();
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.headers["x-gt-csrf"] !== "1")
      throw new ForbiddenException("Missing CSRF header");
    let payload: any;
    try { payload = this.jwt.verify(token); } catch { throw new UnauthorizedException(); }
    if (payload.typ !== "visitor") throw new UnauthorizedException();
    const user = await this.prisma.db.user.findUnique({ where: { id: payload.sub } });
    if (!user || user.role !== "VISITOR" || user.tokenVersion !== payload.v) throw new UnauthorizedException();
    req.visitor = user;
    return true;
  }
}
