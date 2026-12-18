import { Module } from "@nestjs/common";
import { APP_INTERCEPTOR } from "@nestjs/core";
import { AuditModule } from "./audit/audit.module";
import { AuditInterceptor } from "./audit/audit.interceptor";
import { JwtModule } from "@nestjs/jwt";
import { PrismaService } from "./prisma/prisma.service";
import { RevalidateService } from "./common/revalidate.service";
import { AuthModule } from "./auth/auth.module";
import { DestinationsModule } from "./destinations/destinations.module";
import { ToursModule } from "./tours/tours.module";
import { ReviewsModule } from "./reviews/reviews.module";
import { ContactsModule } from "./contacts/contacts.module";
import { CallsModule } from "./calls/calls.module";
import { ProfileModule } from "./profile/profile.module";
import { AccountModule } from "./account/account.module";
import { AnalyticsModule } from "./analytics/analytics.module";
import { MaintenanceModule } from "./maintenance/maintenance.module";
import { LegalModule } from "./legal/legal.module";
import { HealthModule } from "./health/health.module";
import { MediaModule } from "./media/media.module";
import { GalleryModule } from "./gallery/gallery.module";

if (!process.env.JWT_SECRET && process.env.NODE_ENV === "production") {
  throw new Error("JWT_SECRET must be set in production");
}

@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET ?? "dev-secret-do-not-use-in-prod",
      signOptions: { expiresIn: "7d" },
    }),
    AuthModule, DestinationsModule, ToursModule, ReviewsModule,
    ContactsModule, CallsModule, ProfileModule, MediaModule, GalleryModule, AuditModule, AccountModule, AnalyticsModule, MaintenanceModule, LegalModule, HealthModule,
  ],
  providers: [PrismaService, RevalidateService, { provide: APP_INTERCEPTOR, useClass: AuditInterceptor }],
  exports: [PrismaService, RevalidateService],
})
export class AppModule {}
