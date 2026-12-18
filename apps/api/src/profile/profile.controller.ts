import { Body, Controller, Get, Patch, UseGuards } from "@nestjs/common";
import { ProfileService } from "./profile.service";
import { AdminGuard } from "../auth/admin.guard";
import { Roles } from "../auth/roles";

@Controller("profile")
export class ProfileController {
  constructor(private svc: ProfileService) {}

  @Get() get() { return this.svc.get(); }
  @UseGuards(AdminGuard) @Roles("EDITOR") @Patch() update(@Body() b: any) { return this.svc.update(b); }
}
