import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ContactsService } from "./contacts.service";
import { AdminGuard } from "../auth/admin.guard";
import { Roles } from "../auth/roles";

@Controller("contact")
export class ContactsController {
  constructor(private svc: ContactsService) {}

  @Post() create(@Body() b: any) { return this.svc.create(b).then(() => ({ ok: true })); }
  @UseGuards(AdminGuard) @Roles("MODERATOR") @Get() findAll() { return this.svc.findAll(); }
  @UseGuards(AdminGuard) @Roles("MODERATOR") @Patch(":id") setStatus(@Param("id") id: string, @Body() b: any) { return this.svc.setStatus(id, b?.status); }
}
