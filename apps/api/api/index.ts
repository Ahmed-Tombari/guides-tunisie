import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { ExpressAdapter } from "@nestjs/platform-express";
import express from "express";
import { AppModule } from "../src/app.module";
import { securityHeaders } from "../src/common/headers";

const server = express();
let ready: Promise<void> | null = null;

async function bootstrap() {
  const origins = process.env.WEB_URL?.split(",").map((s) => s.trim()).filter(Boolean);
  const app = await NestFactory.create(AppModule, new ExpressAdapter(server));
  app.enableCors({ origin: origins?.length ? origins : false, credentials: false });
  app.use(securityHeaders);
  app.setGlobalPrefix("api/v1");
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.init();
}

export default async function handler(req: any, res: any) {
  if (!ready) {
    ready = bootstrap().catch((err) => {
      ready = null;
      throw err;
    });
  }
  await ready;
  server(req, res);
}
