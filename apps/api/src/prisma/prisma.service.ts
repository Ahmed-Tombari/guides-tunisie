import { Injectable } from "@nestjs/common";
import { prisma } from "@gt/db";

@Injectable()
export class PrismaService {
  db = prisma;
}
