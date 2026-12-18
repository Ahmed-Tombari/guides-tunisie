import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { AuditService } from "./audit.service";
import { AdminGuard } from "../auth/admin.guard";

@Controller("audit")
export class AuditController {
  constructor(private svc: AuditService) {}

  @UseGuards(AdminGuard) @Get() list(@Query("limit") limit?: string) { return this.svc.list(Number(limit) || 100); }
}
