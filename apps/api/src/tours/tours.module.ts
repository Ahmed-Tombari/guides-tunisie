import { Module } from "@nestjs/common";
import { ToursController } from "./tours.controller";
import { ToursService } from "./tours.service";
import { PrismaService } from "../prisma/prisma.service";
import { RevalidateService } from "../common/revalidate.service";

@Module({
  controllers: [ToursController],
  providers: [ToursService, PrismaService, RevalidateService],
})
export class ToursModule {}
