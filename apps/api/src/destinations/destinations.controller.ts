import { Body, NotFoundException, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { DestinationsService } from "./destinations.service";
import { AdminGuard } from "../auth/admin.guard";
import { Roles } from "../auth/roles";

@Controller("destinations")
export class DestinationsController {
  constructor(private svc: DestinationsService) {}

  @Get() findPublic() { return this.svc.findPublic(); }
  @UseGuards(AdminGuard) @Roles("EDITOR") @Get("all") findAll() { return this.svc.findAll(); }
  @Get(":slug") async bySlug(@Param("slug") slug: string) {
    const row = await this.svc.findBySlug(slug);
    if (!row) throw new NotFoundException();
    return row;
  }
  @UseGuards(AdminGuard) @Roles("EDITOR") @Post() create(@Body() b: any) { return this.svc.create(b); }
  @UseGuards(AdminGuard) @Roles("EDITOR") @Patch(":id") update(@Param("id") id: string, @Body() b: any) { return this.svc.update(id, b); }
  @UseGuards(AdminGuard) @Roles("EDITOR") @Delete(":id") remove(@Param("id") id: string) { return this.svc.remove(id); }
}
