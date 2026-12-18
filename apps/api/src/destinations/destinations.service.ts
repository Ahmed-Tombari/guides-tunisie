import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { RevalidateService } from "../common/revalidate.service";
import { pick } from "../common/pick";
import { normalize, rethrow } from "../common/validate";
import { assertSlugsFree, identifiers, slugWhere } from "../common/slugs";

const FIELDS = ["description", "slug", "slugs", "name", "summary", "region", "image", "fromPrice", "status", "featured", "order"];

@Injectable()
export class DestinationsService {
  constructor(private prisma: PrismaService, private reval: RevalidateService) {}

  findPublic() {
    return this.prisma.db.destination.findMany({ where: { status: "PUBLISHED" }, orderBy: { order: "asc" } });
  }
  findAll() { return this.prisma.db.destination.findMany({ orderBy: { order: "asc" } }); }

  // Accepts the permanent slug or an address in any language; includes the destination's published tours.
  findBySlug(slug: string) {
    return this.prisma.db.destination.findFirst({
      where: { status: "PUBLISHED", ...slugWhere(slug) },
      include: { tours: { where: { status: "PUBLISHED" }, orderBy: { order: "asc" } } },
    });
  }

  // A destination's name appears on its tours, so both caches must refresh.
  private refresh() { return Promise.all([this.reval.revalidate("destinations"), this.reval.revalidate("tours")]); }

  async create(body: any) {
    const data = normalize(pick<any>(body, FIELDS), { creating: true });
    await assertSlugsFree(this.prisma.db.destination, identifiers(data.slug, data.slugs));
    const row = await this.prisma.db.destination.create({ data }).catch(rethrow);
    await this.refresh();
    return row;
  }

  async update(id: string, body: any) {
    const data = normalize(pick<any>(body, FIELDS), { creating: false });
    if (data.slug || data.slugs) {
      const cur = await this.prisma.db.destination.findUnique({ where: { id } });
      if (!cur) throw new BadRequestException("Record not found");
      await assertSlugsFree(this.prisma.db.destination, identifiers(data.slug ?? cur.slug, data.slugs ?? cur.slugs ?? {}), id);
    }
    const row = await this.prisma.db.destination.update({ where: { id }, data }).catch(rethrow);
    await this.refresh();
    return row;
  }

  async remove(id: string) {
    await this.prisma.db.destination.delete({ where: { id } }).catch(rethrow); // its tours are kept (link becomes empty)
    await this.refresh();
    return { ok: true };
  }
}
