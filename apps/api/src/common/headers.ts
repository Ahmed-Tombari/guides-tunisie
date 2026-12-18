// Basic hardening for every API response; admin (cookie-authenticated) responses must never be cached.
export function securityHeaders(req: any, res: any, next: () => void) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (String(req.headers?.cookie ?? "").includes("gt_admin=") || /\/auth\/admin\//.test(req.url ?? "")) {
    res.setHeader("Cache-Control", "no-store");
  }
  next();
}
