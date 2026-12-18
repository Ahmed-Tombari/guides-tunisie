import { Module } from "@nestjs/common";
import { LegalController } from "./legal.controller";
import { LegalService } from "./legal.service";
import { PrismaService } from "../prisma/prisma.service";
import { RevalidateService } from "../common/revalidate.service";

@Module({ controllers: [LegalController], providers: [LegalService, PrismaService, RevalidateService] })
export class LegalModule {}
