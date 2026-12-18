import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { RevalidateService } from "../common/revalidate.service";
import { MediaService } from "../media/media.service";
import { pick } from "../common/pick";
import { normalize, rethrow } from "../common/validate";

const FIELDS = ["url", "alt", "caption", "credit", "destination", "consent", "status", "order", "takenAt"];
const PUBLISHABLE_CONSENT = ["NOT_REQUIRED", "OBTAINED"];

// The rule that protects travelers: no consent, no publication.
function assertPublishable(rec: { status?: string; consent?: string }) {
  if (rec.status === "PUBLISHED" && !PUBLISHABLE_CONSENT.includes(rec.consent ?? ""))
    throw new BadRequestException("A photo can only be published when consent is 'Not required' or 'Obtained'");
}

@Injectable()
export class GalleryService {
  constructor(private prisma: PrismaService, private reval: RevalidateService, private media: MediaService) {}

  findPublic() {
    return this.prisma.db.mediaItem.findMany({
      where: { status: "PUBLISHED", consent: { in: PUBLISHABLE_CONSENT as any } }, // double check at read time
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });
  }
  findAll() { return this.prisma.db.mediaItem.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }] }); }

  async create(body: any) {
    const data = normalize(pick<any>(body, FIELDS), { creating: false });
    if (!data.url) throw new BadRequestException("An image is required");
    if (!data.alt) throw new BadRequestException("alt: French text is required");
    assertPublishable({ status: data.status ?? "DRAFT", consent: data.consent ?? "PENDING" });
    const row = await this.prisma.db.mediaItem.create({ data }).catch(rethrow);
    await this.reval.revalidate("gallery");
    return row;
  }

  async update(id: string, body: any) {
    const data = normalize(pick<any>(body, FIELDS), { creating: false });
    const current = await this.prisma.db.mediaItem.findUnique({ where: { id } });
    if (!current) throw new BadRequestException("Record not found");
    assertPublishable({ ...current, ...data });
    const row = await this.prisma.db.mediaItem.update({ where: { id }, data }).catch(rethrow);
    await this.reval.revalidate("gallery");
    return row;
  }

  async remove(id: string) {
    const row = await this.prisma.db.mediaItem.delete({ where: { id } }).catch(rethrow);
    await this.media.deleteByUrl(row.url); // best effort: never blocks the delete
    await this.reval.revalidate("gallery");
    return { ok: true };
  }
}
