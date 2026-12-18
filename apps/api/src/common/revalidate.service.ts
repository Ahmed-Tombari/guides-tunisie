import { Injectable } from "@nestjs/common";

// Tells the Next.js web app to refresh cached pages after a content change.
// The secret travels in a header, never in the URL (URLs end up in logs).
@Injectable()
export class RevalidateService {
  async revalidate(tag: string) {
    const url = process.env.WEB_URL?.split(",")[0];
    const secret = process.env.REVALIDATION_SECRET;
    if (!url || !secret) return;
    try {
      await fetch(`${url}/api/revalidate?tag=${encodeURIComponent(tag)}`, {
        method: "POST",
        headers: { "x-revalidation-secret": secret },
      });
    } catch (e) {
      console.error("Revalidate failed", e);
    }
  }
}
