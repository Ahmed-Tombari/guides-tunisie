import { Body, Controller, Get, Post, Req, Res, UseGuards } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { AdminGuard } from "./admin.guard";
import { Roles } from "./roles";
import { COOKIE, cookieOptions } from "../common/cookies";
import { ipOf } from "../audit/audit.service";

const ANY_STAFF = ["EDITOR", "MODERATOR"]; // SUPER_ADMIN is implicit

@Controller("auth")
export class AuthController {
  constructor(private auth: AuthService) {}

  // staff: the session lives in an HttpOnly cookie, never in a token the page can read
  @Post("admin/login")
  async adminLogin(@Body() b: any, @Req() req: any, @Res({ passthrough: true }) res: any) {
    const user = await this.auth.adminLogin(b?.email, b?.password, b?.code, ipOf(req));
    res.cookie(COOKIE, this.auth.sessionToken(user), cookieOptions());
    return this.auth.profileOf(user);
  }

  @UseGuards(AdminGuard) @Roles(...ANY_STAFF)
  @Post("admin/logout")
  logout(@Res({ passthrough: true }) res: any) {
    res.clearCookie(COOKIE, { ...cookieOptions(), maxAge: undefined });
    return { ok: true };
  }

  @UseGuards(AdminGuard) @Roles(...ANY_STAFF)
  @Get("admin/me") me(@Req() req: any) { return this.auth.me(req.user.sub); }

  @UseGuards(AdminGuard) @Roles(...ANY_STAFF)
  @Post("admin/change-password")
  async changePassword(@Body() b: any, @Req() req: any, @Res({ passthrough: true }) res: any) {
    const u = await this.auth.changePassword(req.user.sub, b?.current, b?.next, ipOf(req));
    res.cookie(COOKIE, this.auth.sessionToken(u), cookieOptions()); // keep *this* device signed in
    return { ok: true };
  }

  @UseGuards(AdminGuard) @Roles(...ANY_STAFF)
  @Post("admin/logout-all")
  async logoutAll(@Req() req: any, @Res({ passthrough: true }) res: any) {
    await this.auth.logoutEverywhere(req.user.sub, ipOf(req));
    res.clearCookie(COOKIE, { ...cookieOptions(), maxAge: undefined });
    return { ok: true };
  }

  @UseGuards(AdminGuard) @Roles(...ANY_STAFF) @Post("admin/2fa/setup") totpSetup(@Req() req: any) { return this.auth.totpSetup(req.user.sub); }
  @UseGuards(AdminGuard) @Roles(...ANY_STAFF) @Post("admin/2fa/enable")
  totpEnable(@Body() b: any, @Req() req: any) { return this.auth.totpEnable(req.user.sub, b?.code, ipOf(req)).then(() => ({ ok: true })); }
  @UseGuards(AdminGuard) @Roles(...ANY_STAFF) @Post("admin/2fa/disable")
  totpDisable(@Body() b: any, @Req() req: any) { return this.auth.totpDisable(req.user.sub, b?.password, b?.code, ipOf(req)).then(() => ({ ok: true })); }
}
