import { Module } from "@nestjs/common";
import { ProfileController } from "./profile.controller";
import { ProfileService } from "./profile.service";
import { PrismaService } from "../prisma/prisma.service";
import { RevalidateService } from "../common/revalidate.service";

@Module({
  controllers: [ProfileController],
  providers: [ProfileService, PrismaService, RevalidateService],
})
export class ProfileModule {}
