import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { ReviewsService } from "./reviews.service";
import { AdminGuard } from "../auth/admin.guard";
import { VisitorGuard } from "../account/visitor.guard";
import { Roles } from "../auth/roles";

@Controller("reviews")
export class ReviewsController {
  constructor(private svc: ReviewsService) {}

  @Get() findApproved() { return this.svc.findApproved(); }
  @UseGuards(VisitorGuard) @Post() submit(@Req() req: any, @Body() b: any) { return this.svc.submit(req.visitor, b); }
  @UseGuards(AdminGuard) @Roles("MODERATOR") @Get("all") findAll() { return this.svc.findAll(); }
  @UseGuards(AdminGuard) @Roles("MODERATOR") @Patch(":id/approve") approve(@Param("id") id: string) { return this.svc.moderate(id, "APPROVED"); }
  @UseGuards(AdminGuard) @Roles("MODERATOR") @Patch(":id/verified") verified(@Param("id") id: string, @Body() b: any) { return this.svc.setVerified(id, b?.verified); }
  @UseGuards(AdminGuard) @Roles("MODERATOR") @Patch(":id/reject") reject(@Param("id") id: string) { return this.svc.moderate(id, "REJECTED"); }
}
