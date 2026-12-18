import { Module } from "@nestjs/common";
import { CallsController } from "./calls.controller";
import { CallsService } from "./calls.service";
import { PrismaService } from "../prisma/prisma.service";
import { EmailService } from "../common/email.service";

@Module({ controllers: [CallsController], providers: [CallsService, PrismaService, EmailService] })
export class CallsModule {}
