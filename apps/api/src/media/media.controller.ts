import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { MediaService } from "./media.service";
import { AdminGuard } from "../auth/admin.guard";
import { Roles } from "../auth/roles";

@Controller("media")
@UseGuards(AdminGuard)
@Roles("EDITOR")
export class MediaController {
  constructor(private svc: MediaService) {}

  @Post("presign") presign(@Body() b: any) { return this.svc.presign(b?.contentType, b?.size); }
}
