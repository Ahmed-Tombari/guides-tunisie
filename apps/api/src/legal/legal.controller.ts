import { Body, Controller, Get, Param, Patch, UseGuards } from "@nestjs/common";
import { LegalService } from "./legal.service";
import { AdminGuard } from "../auth/admin.guard";
import { Roles } from "../auth/roles";

@Controller("legal")
export class LegalController {
  constructor(private svc: LegalService) {}

  @Get() findAll() { return this.svc.findAll(); }
  @Get(":slug") one(@Param("slug") slug: string) { return this.svc.findBySlug(slug); }
  @UseGuards(AdminGuard) @Roles("EDITOR") @Patch(":id") update(@Param("id") id: string, @Body() b: any) { return this.svc.update(id, b); }
}
