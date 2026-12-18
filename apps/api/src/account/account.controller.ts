import { Body, Controller, Delete, Get, Patch, Post, Req, Res, UseGuards } from "@nestjs/common";
import { AccountService } from "./account.service";
import { VISITOR_COOKIE, VisitorGuard } from "./visitor.guard";
import { cookieOptions } from "../common/cookies";

const opts = () => ({ ...cookieOptions(), sameSite: "lax" as const, maxAge: 14 * 24 * 3600e3 });

@Controller("account")
export class AccountController {
  constructor(private svc: AccountService) {}

  @Post("register") register(@Body() b: any) { return this.svc.register(b); }

  @Post("login")
  async login(@Body() b: any, @Res({ passthrough: true }) res: any) {
    const u = await this.svc.login(b?.email, b?.password);
    res.cookie(VISITOR_COOKIE, this.svc.sessionToken(u), opts());
    return this.svc.me(u);
  }

  @Post("verify-email") verify(@Body() b: any) { return this.svc.verifyEmail(b?.token); }
  @Post("forgot-password") forgot(@Body() b: any) { return this.svc.forgotPassword(b?.email); }
  @Post("reset-password") reset(@Body() b: any) { return this.svc.resetPassword(b?.token, b?.password); }

  @UseGuards(VisitorGuard) @Post("logout")
  logout(@Res({ passthrough: true }) res: any) { res.clearCookie(VISITOR_COOKIE, { ...opts(), maxAge: undefined }); return { ok: true }; }

  @UseGuards(VisitorGuard) @Get("me") me(@Req() req: any) { return this.svc.me(req.visitor); }
  @UseGuards(VisitorGuard) @Patch("me") update(@Req() req: any, @Body() b: any) { return this.svc.updateMe(req.visitor, b); }
  @UseGuards(VisitorGuard) @Post("resend-verification") resend(@Req() req: any) { return this.svc.resendVerification(req.visitor); }
  @UseGuards(VisitorGuard) @Get("reviews") reviews(@Req() req: any) { return this.svc.myReviews(req.visitor); }
  @UseGuards(VisitorGuard) @Get("export") export(@Req() req: any) { return this.svc.exportData(req.visitor); }

  @UseGuards(VisitorGuard) @Delete("me")
  async remove(@Req() req: any, @Body() b: any, @Res({ passthrough: true }) res: any) {
    const r = await this.svc.deleteMe(req.visitor, b?.password);
    res.clearCookie(VISITOR_COOKIE, { ...opts(), maxAge: undefined });
    return r;
  }
}
