import { Module } from "@nestjs/common";
import { ReviewsController } from "./reviews.controller";
import { ReviewsService } from "./reviews.service";
import { PrismaService } from "../prisma/prisma.service";
import { RevalidateService } from "../common/revalidate.service";
import { EmailService } from "../common/email.service";

@Module({
  controllers: [ReviewsController],
  providers: [ReviewsService, PrismaService, RevalidateService, EmailService],
})
export class ReviewsModule {}
