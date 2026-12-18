import { Module } from "@nestjs/common";
import { ContactsController } from "./contacts.controller";
import { ContactsService } from "./contacts.service";
import { PrismaService } from "../prisma/prisma.service";
import { EmailService } from "../common/email.service";

@Module({ controllers: [ContactsController], providers: [ContactsService, PrismaService, EmailService] })
export class ContactsModule {}
