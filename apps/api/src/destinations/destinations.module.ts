import { Module } from "@nestjs/common";
import { DestinationsController } from "./destinations.controller";
import { DestinationsService } from "./destinations.service";
import { PrismaService } from "../prisma/prisma.service";
import { RevalidateService } from "../common/revalidate.service";

@Module({
  controllers: [DestinationsController],
  providers: [DestinationsService, PrismaService, RevalidateService],
})
export class DestinationsModule {}
