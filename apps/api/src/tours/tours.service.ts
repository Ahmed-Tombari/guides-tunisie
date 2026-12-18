import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { RevalidateService } from "../common/revalidate.service";
import { pick } from "../common/pick";
import { normalize, rethrow } from "../common/validate";
import { assertSlugsFree, identifiers, slugWhere } from "../common/slugs";

const FIELDS = ["description", "slug", "slugs", "title", "summary", "destinationId", "duration", "groupSize", "price", "currency", "image", "status", "featured", "order"];
const WITH_DEST = { destinationRef: { select: { id: true, slug: true, slugs: true, name: true } } };

@Injectable()
export class ToursService {
  constructor(private prisma: PrismaService, private reval: RevalidateService) {}

  findPublic() {
    return this.prisma.db.tour.findMany({ where: { status: "PUBLISHED" }, orderBy: { order: "asc" }, include: WITH_DEST });
  }
  findAll() { return this.prisma.db.tour.findMany({ orderBy: { order: "asc" }, include: WITH_DEST }); }

  // Accepts the permanent slug or an address in any language.
  findBySlug(slug: string) {
    return this.prisma.db.tour.findFirst({ where: { status: "PUBLISHED", ...slugWhere(slug) }, include: WITH_DEST });
  }

  async create(body: any) {
    const data = normalize(pick<any>(body, FIELDS), { creating: true });
    await assertSlugsFree(this.prisma.db.tour, identifiers(data.slug, data.slugs));
    const row = await this.prisma.db.tour.create({ data }).catch(rethrow);
    await this.reval.revalidate("tours");
    return row;
  }

  async update(id: string, body: any) {
    const data = normalize(pick<any>(body, FIELDS), { creating: false });
    if (data.slug || data.slugs) {
      const cur = await this.prisma.db.tour.findUnique({ where: { id } });
      if (!cur) throw new BadRequestException("Record not found");
      await assertSlugsFree(this.prisma.db.tour, identifiers(data.slug ?? cur.slug, data.slugs ?? cur.slugs ?? {}), id);
    }
    const row = await this.prisma.db.tour.update({ where: { id }, data }).catch(rethrow);
    await this.reval.revalidate("tours");
    return row;
  }

  async remove(id: string) {
    await this.prisma.db.tour.delete({ where: { id } }).catch(rethrow);
    await this.reval.revalidate("tours");
    return { ok: true };
  }
}
