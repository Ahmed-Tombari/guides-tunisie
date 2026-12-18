import { HttpException } from "@nestjs/common";

// Database-backed limits (work on serverless, unlike in-memory counters, and need no IP storage):
//  - max 3 requests per email address per 24 h (stops someone using the form to spam a victim's inbox)
//  - max 40 requests per hour overall (circuit breaker against floods)
export async function assertWithinLimits(db: any, email: string) {
  const day = new Date(Date.now() - 864e5);
  const hour = new Date(Date.now() - 36e5);
  const [c1, c2, g1, g2] = await Promise.all([
    db.contactRequest.count({ where: { email, createdAt: { gte: day } } }),
    db.callRequest.count({ where: { email, createdAt: { gte: day } } }),
    db.contactRequest.count({ where: { createdAt: { gte: hour } } }),
    db.callRequest.count({ where: { createdAt: { gte: hour } } }),
  ]);
  if (c1 + c2 >= 3) throw new HttpException("Too many requests from this email address. Please try again tomorrow.", 429);
  if (g1 + g2 >= 40) throw new HttpException("We are receiving too many requests right now. Please try again later.", 429);
}
