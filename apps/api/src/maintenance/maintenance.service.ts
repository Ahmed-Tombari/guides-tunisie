import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

const days = (n: number) => new Date(Date.now() - n * 864e5);

// Enforces the retention periods promised in the privacy policy.
@Injectable()
export class MaintenanceService {
  constructor(private prisma: PrismaService) {}

  async purge() {
    const db = this.prisma.db;
    const result: Record<string, number> = {};
    result.analytics = (await db.visitEvent.deleteMany({ where: { createdAt: { lt: days(395) } } })).count;            // 13 months
    result.auditLogs = (await db.auditLog.deleteMany({ where: { createdAt: { lt: days(730) } } })).count;             // 24 months
    result.emailTokens = (await db.emailToken.deleteMany({ where: { expiresAt: { lt: days(7) } } })).count;
    result.unverifiedAccounts = (await db.user.deleteMany({ where: { role: "VISITOR", verified: false, createdAt: { lt: days(30) } } })).count;
    // Business records are only purged when explicitly switched on, so nothing customer-related disappears by surprise.
    if (process.env.RETENTION_PURGE_REQUESTS === "true") {
      result.contactRequests = (await db.contactRequest.deleteMany({ where: { createdAt: { lt: days(730) }, status: { in: ["NEW", "OPENED", "REPLIED", "CLOSED"] } } })).count;
      result.callRequests = (await db.callRequest.deleteMany({ where: { createdAt: { lt: days(730) }, status: { in: ["COMPLETED", "CLOSED"] } } })).count;
    }
    return result;
  }
}
