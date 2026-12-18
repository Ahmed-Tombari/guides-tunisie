import { Injectable } from "@nestjs/common";

export interface Mail { to: string; subject: string; html: string; text: string; replyTo?: string }

// Sends through a transactional-email HTTP API (Resend-compatible). Never throws:
// a mail outage must not make a visitor's contact form fail.
@Injectable()
export class EmailService {
  async send(m: Mail): Promise<boolean> {
    const key = process.env.EMAIL_API_KEY;
    const from = process.env.EMAIL_FROM;
    if (!key || !from) {
      console.warn("[email] not configured, notification skipped");
      return false;
    }
    // Awaited (not fire-and-forget): serverless functions can be frozen once the response is sent.
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    try {
      const res = await fetch(process.env.EMAIL_API_URL ?? "https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [m.to], subject: m.subject, html: m.html, text: m.text, reply_to: m.replyTo }),
        signal: ctrl.signal,
      });
      if (!res.ok) {
        console.error("[email] provider refused the message", res.status, (await res.text()).slice(0, 200));
        return false;
      }
      return true;
    } catch (e: any) {
      console.error("[email] send failed", e?.name ?? e);
      return false;
    } finally {
      clearTimeout(timer);
    }
  }
}
