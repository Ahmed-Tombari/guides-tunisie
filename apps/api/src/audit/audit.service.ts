import { Injectable } from "@nestjs/common";
import { createHmac } from "crypto";
import { PrismaService } from "../prisma/prisma.service";

export const ipOf = (req: any): string =>
  String(req?.headers?.["x-forwarded-for"] ?? req?.ip ?? "").split(",")[0].trim();

const hashIp = (ip: string) =>
  ip ? createHmac("sha256", process.env.IP_HASH_SECRET ?? process.env.JWT_SECRET ?? "dev-only").update(ip).digest("hex").slice(0, 16) : null;

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  // Never throws: auditing must not break the action being audited.
  async log(e: { userId?: string | null; userEmail?: string | null; action: string; entity?: string; entityId?: string; ip?: string; ok?: boolean }) {
    try {
      await this.prisma.db.auditLog.create({
        data: { userId: e.userId ?? null, userEmail: e.userEmail ?? null, action: e.action, entity: e.entity, entityId: e.entityId, ipHash: hashIp(e.ip ?? ""), ok: e.ok ?? true },
      });
    } catch (err) { console.error("[audit] write failed", err); }
  }

  list(limit = 100) {
    return this.prisma.db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: Math.min(limit, 500) });
  }
}
