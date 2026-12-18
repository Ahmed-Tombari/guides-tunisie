export const COOKIE = "gt_admin";
export const SESSION_HOURS = 8;

export function getCookie(header: string | undefined, name: string) {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return undefined;
}

export const cookieOptions = () => ({
  httpOnly: true,                                   // not readable by page scripts
  secure: process.env.NODE_ENV === "production",    // HTTPS only
  sameSite: "strict" as const,                      // never sent on cross-site requests
  path: "/",
  maxAge: SESSION_HOURS * 3600 * 1000,
});
