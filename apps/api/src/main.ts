import "reflect-metadata";
import "./env";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { AppModule } from "./app.module";
import { securityHeaders } from "./common/headers";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const origins = process.env.WEB_URL?.split(",").map((s) => s.trim()).filter(Boolean);
  app.enableCors({
    origin: origins?.length ? origins : "http://localhost:3000",
    credentials: false,
  });
  app.use(securityHeaders);
  app.setGlobalPrefix("api/v1");
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const port = process.env.PORT ?? 4000;
  await app.listen(port);
  console.log(`API running on http://localhost:${port}/api/v1`);
}
bootstrap();
