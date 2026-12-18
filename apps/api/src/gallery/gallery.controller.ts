import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { GalleryService } from "./gallery.service";
import { AdminGuard } from "../auth/admin.guard";
import { Roles } from "../auth/roles";

@Controller("gallery")
export class GalleryController {
  constructor(private svc: GalleryService) {}

  @Get() findPublic() { return this.svc.findPublic(); }
  @UseGuards(AdminGuard) @Roles("EDITOR") @Get("all") findAll() { return this.svc.findAll(); }
  @UseGuards(AdminGuard) @Roles("EDITOR") @Post() create(@Body() b: any) { return this.svc.create(b); }
  @UseGuards(AdminGuard) @Roles("EDITOR") @Patch(":id") update(@Param("id") id: string, @Body() b: any) { return this.svc.update(id, b); }
  @UseGuards(AdminGuard) @Roles("EDITOR") @Delete(":id") remove(@Param("id") id: string) { return this.svc.remove(id); }
}
