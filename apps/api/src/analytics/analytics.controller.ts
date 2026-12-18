import { Body, Controller, Get, Headers, HttpCode, Post, Query, UnauthorizedException, UseGuards } from "@nestjs/common";
import { AnalyticsService } from "./analytics.service";
import { AdminGuard } from "../auth/admin.guard";
import { secretOk } from "../common/secret";

@Controller("analytics")
export class AnalyticsController {
  constructor(private svc: AnalyticsService) {}

  // Only the website's own collector (which checks consent) holds the secret; random internet traffic can't write here.
  @Post("events") @HttpCode(204)
  async events(@Body() b: any, @Headers("x-analytics-secret") secret?: string) {
    if (!secretOk(secret, process.env.ANALYTICS_SECRET)) throw new UnauthorizedException();
    await this.svc.record(b);
  }

  // SUPER_ADMIN only (no @Roles = deny by default).
  @UseGuards(AdminGuard) @Get("summary")
  summary(@Query("days") days?: string) {
    const n = Math.min(365, Math.max(1, parseInt(days ?? "30", 10) || 30));
    return this.svc.summary(n);
  }
}
