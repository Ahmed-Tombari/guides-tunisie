import { Injectable } from "@nestjs/common";

// Tells the Next.js web app to refresh cached pages after a content change.
// Uses the public WEB_URL origin (Vercel Services forbids circular api <-> web bindings,
// so only `web` binds `api` via API_INTERNAL_URL).
// The secret travels in a header, never in the URL (URLs end up in logs).
@Injectable()
export class RevalidateService {
  async revalidate(tag: string) {
    const raw = process.env.WEB_URL?.split(",")[0]?.trim();
    const secret = process.env.REVALIDATION_SECRET;
    if (!raw || !secret) return;
    try {
      const target = new URL(`api/revalidate?tag=${encodeURIComponent(tag)}`, raw.endsWith("/") ? raw : `${raw}/`);
      await fetch(target, {
        method: "POST",
        headers: { "x-revalidation-secret": secret },
      });
    } catch (e) {
      console.error("Revalidate failed", e);
    }
  }
}
