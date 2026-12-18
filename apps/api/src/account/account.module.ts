import { Module } from "@nestjs/common";
import { AccountController } from "./account.controller";
import { AccountService } from "./account.service";
import { PrismaService } from "../prisma/prisma.service";
import { EmailService } from "../common/email.service";
import { RevalidateService } from "../common/revalidate.service";

@Module({ controllers: [AccountController], providers: [AccountService, PrismaService, EmailService, RevalidateService] })
export class AccountModule {}
