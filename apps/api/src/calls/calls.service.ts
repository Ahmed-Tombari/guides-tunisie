import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { str } from "../common/pick";
import { EmailService } from "../common/email.service";
import { callConfirmed, ownerNotice, visitorReceipt } from "../common/email.templates";
import { assertWithinLimits } from "../common/ratelimit";

const LOCALES = ["ar", "fr", "en", "de"];
const METHODS = ["Phone", "WhatsApp", "WhatsApp video", "Google Meet", "Zoom"];

@Injectable()
export class CallsService {
  constructor(private prisma: PrismaService, private mail: EmailService) {}

  async create(b: any) {
    if (b?.website) return null; // honeypot
    const name = str(b?.name, 100), email = str(b?.email, 200)?.toLowerCase();
    if (!name || !email || !/^\S+@\S+\.\S+$/.test(email))
      throw new BadRequestException("name and a valid email are required");
    await assertWithinLimits(this.prisma.db, email);
    const row = await this.prisma.db.callRequest.create({
      data: {
        name, email,
        phone: str(b.phone, 40), country: str(b.country, 80), date: str(b.date, 40),
        message: str(b.message, 3000),
        method: METHODS.includes(b.method) ? b.method : "WhatsApp",
        locale: LOCALES.includes(b.locale) ? b.locale : "fr",
      },
    });
    const owner = process.env.NOTIFY_EMAIL;
    await Promise.allSettled([
      owner ? this.mail.send(ownerNotice("call", row, owner)) : Promise.resolve(false),
      this.mail.send(visitorReceipt("call", row)),
    ]);
    return row;
  }
  findAll() { return this.prisma.db.callRequest.findMany({ orderBy: { createdAt: "desc" } }); }
  async confirm(id: string) {
    const before = await this.prisma.db.callRequest.findUnique({ where: { id } });
    if (!before) throw new BadRequestException("Record not found");
    const row = await this.prisma.db.callRequest.update({ where: { id }, data: { status: "CONFIRMED" } });
    if (before.status !== "CONFIRMED") await this.mail.send(callConfirmed(row)); // once, not on every click
    return row;
  }

  complete(id: string) {
    return this.prisma.db.callRequest.update({ where: { id }, data: { status: "COMPLETED" } });
  }
}
