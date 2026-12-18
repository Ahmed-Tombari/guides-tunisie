export const CONSENT_EVENT = "gt:consent";
export const OPEN_EVENT = "gt:open-consent";
export type Consent = "a1" | "a0" | null; // a1 = analytics allowed, a0 = refused

const read = (name: string) => document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.split("=")[1];

export const getConsent = (): Consent => {
  const v = read("gt_consent");
  return v === "a1" || v === "a0" ? v : null;
};

const secure = () => (location.protocol === "https:" ? "; secure" : "");

export function setConsent(v: "a1" | "a0") {
  document.cookie = `gt_consent=${v}; path=/; max-age=15552000; samesite=lax${secure()}`; // 6 months
  if (v === "a0") removeVisitorId();
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function removeVisitorId() {
  document.cookie = `gt_vid=; path=/; max-age=0; samesite=lax${secure()}`;
  try { sessionStorage.removeItem("gt_src"); } catch {}
}

// Honour the browser's own "do not track me" signals.
export const browserOptsOut = () =>
  (navigator as any).globalPrivacyControl === true || navigator.doNotTrack === "1" || (window as any).doNotTrack === "1";

export function visitorId() {
  let id = read("gt_vid");
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
    id = crypto.randomUUID();
    document.cookie = `gt_vid=${id}; path=/; max-age=34128000; samesite=lax${secure()}`; // 13 months
  }
  return id;
}
