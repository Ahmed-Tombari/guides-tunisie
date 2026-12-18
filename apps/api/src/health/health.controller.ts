import { Controller, Get, HttpException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

// For uptime monitors. Returns 503 when the database can't be reached. Exposes nothing else.
@Controller("health")
export class HealthController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async check() {
    try {
      await this.prisma.db.$queryRaw`SELECT 1`;
      return { status: "ok" };
    } catch {
      throw new HttpException({ status: "down" }, 503);
    }
  }
}
