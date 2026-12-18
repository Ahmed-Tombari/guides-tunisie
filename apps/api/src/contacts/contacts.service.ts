import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { str } from "../common/pick";
import { EmailService } from "../common/email.service";
import { ownerNotice, visitorReceipt } from "../common/email.templates";
import { assertWithinLimits } from "../common/ratelimit";

const STATUSES = ["NEW", "OPENED", "REPLIED", "CONFIRMED", "COMPLETED", "CLOSED"];
const LOCALES = ["ar", "fr", "en", "de"];

@Injectable()
export class ContactsService {
  constructor(private prisma: PrismaService, private mail: EmailService) {}

  async create(b: any) {
    if (b?.website) return null; // honeypot: bots fill the hidden field. Pretend success, store nothing.
    const name = str(b?.name, 100), email = str(b?.email, 200)?.toLowerCase(), message = str(b?.message, 3000);
    if (!name || !email || !/^\S+@\S+\.\S+$/.test(email) || !message)
      throw new BadRequestException("name, a valid email and message are required");
    await assertWithinLimits(this.prisma.db, email);
    const row = await this.prisma.db.contactRequest.create({
      data: {
        name, email, message,
        phone: str(b.phone, 40), country: str(b.country, 80), destination: str(b.destination, 120),
        locale: LOCALES.includes(b.locale) ? b.locale : "fr",
      },
    });
    const owner = process.env.NOTIFY_EMAIL;
    await Promise.allSettled([
      owner ? this.mail.send(ownerNotice("contact", row, owner)) : Promise.resolve(false),
      this.mail.send(visitorReceipt("contact", row)),
    ]);
    return row;
  }
  findAll() { return this.prisma.db.contactRequest.findMany({ orderBy: { createdAt: "desc" } }); }
  setStatus(id: string, status: string) {
    if (!STATUSES.includes(status)) throw new BadRequestException("invalid status");
    return this.prisma.db.contactRequest.update({ where: { id }, data: { status: status as any } });
  }
}
