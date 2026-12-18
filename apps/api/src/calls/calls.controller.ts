import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { CallsService } from "./calls.service";
import { AdminGuard } from "../auth/admin.guard";
import { Roles } from "../auth/roles";

@Controller("call-requests")
export class CallsController {
  constructor(private svc: CallsService) {}

  @Post() create(@Body() b: any) { return this.svc.create(b).then(() => ({ ok: true })); }
  @UseGuards(AdminGuard) @Roles("MODERATOR") @Get() findAll() { return this.svc.findAll(); }
  @UseGuards(AdminGuard) @Roles("MODERATOR") @Patch(":id/confirm") confirm(@Param("id") id: string) { return this.svc.confirm(id); }
  @UseGuards(AdminGuard) @Roles("MODERATOR") @Patch(":id/complete") complete(@Param("id") id: string) { return this.svc.complete(id); }
}
