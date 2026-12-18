import { BadRequestException, ForbiddenException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { RevalidateService } from "../common/revalidate.service";
import { str } from "../common/pick";
import { EmailService } from "../common/email.service";
import { ownerNotice } from "../common/email.templates";

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService, private reval: RevalidateService, private mail: EmailService) {}

  findApproved() {
    return this.prisma.db.review.findMany({ where: { status: "APPROVED" }, orderBy: { createdAt: "desc" } });
  }
  findAll() { return this.prisma.db.review.findMany({ orderBy: { createdAt: "desc" } }); }

  // Only signed-in visitors with a verified email can review. Always lands in moderation.
  async submit(user: any, data: any) {
    if (!user.verified) throw new ForbiddenException("Please verify your email address before writing a review");
    const text = str(data?.text, 2000);
    if (!text || text.length < 10) throw new BadRequestException("Please write at least a few words");
    const rating = Number(data?.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new BadRequestException("Rating must be 1 to 5");

    const mine = await this.prisma.db.review.findMany({ where: { userId: user.id }, select: { status: true } });
    if (mine.some((r: any) => r.status === "PENDING")) throw new BadRequestException("You already have a review awaiting moderation");
    if (mine.length >= 5) throw new BadRequestException("Review limit reached");

    // "Verified customer": the same email has a request Walid marked as completed.
    const [c, k] = await Promise.all([
      this.prisma.db.contactRequest.count({ where: { email: user.email, status: "COMPLETED" } }),
      this.prisma.db.callRequest.count({ where: { email: user.email, status: "COMPLETED" } }),
    ]);
    const parts = String(user.name).trim().split(/\s+/);
    const name = parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.` : parts[0]; // "Claire D."

    const row = await this.prisma.db.review.create({
      data: { name, country: user.country ?? "", rating, text, status: "PENDING", verified: c + k > 0, userId: user.id },
    });
    const owner = process.env.NOTIFY_EMAIL;
    if (owner) await this.mail.send(ownerNotice("review", row, owner));
    return row;
  }

  async setVerified(id: string, verified: unknown) {
    const r = await this.prisma.db.review.update({ where: { id }, data: { verified: verified === true } });
    await this.reval.revalidate("reviews");
    return r;
  }

  async moderate(id: string, status: "APPROVED" | "REJECTED") {
    const r = await this.prisma.db.review.update({ where: { id }, data: { status } });
    await this.reval.revalidate("reviews");
    return r;
  }
}
