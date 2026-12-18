import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { RevalidateService } from "../common/revalidate.service";
import { pick } from "../common/pick";
import { normalize, rethrow } from "../common/validate";

const FIELDS = ["fullName", "title", "heroLead", "about", "years", "languages", "email", "phone", "whatsapp", "photo"];

@Injectable()
export class ProfileService {
  constructor(private prisma: PrismaService, private reval: RevalidateService) {}

  get() { return this.prisma.db.profile.findUnique({ where: { id: 1 } }); }

  async update(body: any) {
    const p = await this.prisma.db.profile.update({ where: { id: 1 }, data: normalize(pick<any>(body, FIELDS), { creating: false }) }).catch(rethrow);
    await this.reval.revalidate("profile");
    return p;
  }
}
