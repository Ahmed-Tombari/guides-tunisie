import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

const PATH_RE = /^\/(ar|fr|en|de)(\/[a-z0-9\-_/]*)?$/;                       // no query string, no hash
const PRIVATE_RE = /^\/(ar|fr|en|de)\/(account|verify-email|reset-password)(\/|$)/; // never measured
const DEVICES = ["mobile", "tablet", "desktop"];
const BROWSERS = ["chrome", "safari", "firefox", "edge", "other"];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SOURCE_RE = /^[a-z0-9._ -]{1,60}$/i;

const top = (m: Map<string, number>, n = 10) =>
  [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([name, count]) => ({ name, count }));
const bump = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  // Returns false when the event was dropped (never throws on bad input: collectors must stay quiet).
  async record(b: any): Promise<boolean> {
    if (!b || typeof b.vid !== "string" || !UUID_RE.test(b.vid)) return false;
    if (typeof b.path !== "string" || b.path.length > 200 || !PATH_RE.test(b.path) || PRIVATE_RE.test(b.path)) return false;
    // Flood guard per anonymous visitor.
    const recent = await this.prisma.db.visitEvent.count({ where: { visitorId: b.vid, createdAt: { gte: new Date(Date.now() - 3600e3) } } });
    if (recent >= 300) return false;
    await this.prisma.db.visitEvent.create({
      data: {
        visitorId: b.vid.toLowerCase(), path: b.path, locale: b.path.slice(1, 3),
        country: typeof b.country === "string" && /^[A-Z]{2}$/.test(b.country) ? b.country : null,
        device: DEVICES.includes(b.device) ? b.device : null,
        browser: BROWSERS.includes(b.browser) ? b.browser : "other",
        source: typeof b.source === "string" && SOURCE_RE.test(b.source) ? b.source.toLowerCase() : "direct",
      },
    });
    return true;
  }

  async summary(days: number) {
    const since = new Date(Date.now() - days * 864e5);
    const events: any[] = await this.prisma.db.visitEvent.findMany({
      where: { createdAt: { gte: since } },
      select: { visitorId: true, country: true, locale: true, path: true, source: true, device: true, createdAt: true },
      take: 100_000, // plenty for a personal site; the totals say "100000+" if ever reached
    });
    const visitors = new Set<string>();
    const country = new Map<string, number>(), locale = new Map<string, number>(), device = new Map<string, number>(),
      pages = new Map<string, number>(), sources = new Map<string, number>();
    const daily = new Map<string, { views: number; v: Set<string> }>();
    for (const e of events) {
      visitors.add(e.visitorId);
      bump(country, e.country ?? "??"); bump(locale, e.locale ?? "??"); bump(device, e.device ?? "??");
      bump(pages, e.path); bump(sources, e.source ?? "direct");
      const day = new Date(e.createdAt).toISOString().slice(0, 10);
      const d = daily.get(day) ?? { views: 0, v: new Set<string>() };
      d.views++; d.v.add(e.visitorId); daily.set(day, d);
    }
    const [contacts, calls, signups, reviews] = await Promise.all([
      this.prisma.db.contactRequest.count({ where: { createdAt: { gte: since } } }),
      this.prisma.db.callRequest.count({ where: { createdAt: { gte: since } } }),
      this.prisma.db.user.count({ where: { role: "VISITOR", createdAt: { gte: since } } }),
      this.prisma.db.review.count({ where: { createdAt: { gte: since } } }),
    ]);
    return {
      days, truncated: events.length >= 100_000,
      pageViews: events.length, uniqueVisitors: visitors.size,
      countries: top(country), locales: top(locale), devices: top(device), pages: top(pages), sources: top(sources),
      daily: [...daily.entries()].sort().map(([date, d]) => ({ date, views: d.views, visitors: d.v.size })),
      conversions: { contacts, calls, signups, reviews },
    };
  }
}
