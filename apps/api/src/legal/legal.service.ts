import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { RevalidateService } from "../common/revalidate.service";
import { pick } from "../common/pick";
import { normalize, rethrow } from "../common/validate";

@Injectable()
export class LegalService {
  constructor(private prisma: PrismaService, private reval: RevalidateService) {}

  findAll() { return this.prisma.db.legalPage.findMany({ orderBy: { slug: "asc" } }); }

  async findBySlug(slug: string) {
    const row = await this.prisma.db.legalPage.findUnique({ where: { slug } });
    if (!row) throw new NotFoundException();
    return row;
  }

  async update(id: string, body: any) {
    const data = normalize(pick<any>(body, ["title", "body"]), { creating: false });
    const row = await this.prisma.db.legalPage.update({ where: { id }, data }).catch(rethrow);
    await this.reval.revalidate("legal");
    return row;
  }
}
