import { Controller, Get, Headers, UnauthorizedException } from "@nestjs/common";
import { MaintenanceService } from "./maintenance.service";
import { secretOk } from "../common/secret";

@Controller("maintenance")
export class MaintenanceController {
  constructor(private svc: MaintenanceService) {}

  // Called daily by Vercel Cron, which sends "Authorization: Bearer $CRON_SECRET".
  @Get("purge")
  purge(@Headers("authorization") auth?: string) {
    if (!secretOk((auth ?? "").replace(/^Bearer\s+/i, ""), process.env.CRON_SECRET)) throw new UnauthorizedException();
    return this.svc.purge();
  }
}
