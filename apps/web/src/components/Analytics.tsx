"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { browserOptsOut, CONSENT_EVENT, getConsent, removeVisitorId, visitorId } from "@/lib/consent";

const PRIVATE = /^\/(ar|fr|en|de)\/(account|verify-email|reset-password)(\/|$)/;

// Where the visit came from, worked out once per browser session. Only a host name or a utm_source value,
// never a full URL.
function source() {
  try {
    const cached = sessionStorage.getItem("gt_src");
    if (cached) return cached;
    const utm = new URLSearchParams(location.search).get("utm_source");
    let ref = "";
    if (document.referrer) { const h = new URL(document.referrer).hostname; if (h !== location.hostname) ref = h; }
    const src = (utm || ref || "direct").toLowerCase().replace(/[^a-z0-9._ -]/g, "").slice(0, 60) || "direct";
    sessionStorage.setItem("gt_src", src);
    return src;
  } catch { return "direct"; }
}

// Renders nothing. Does nothing at all unless the visitor opted in and the browser isn't sending a privacy signal.
export default function Analytics() {
  const pathname = usePathname();
  const [on, setOn] = useState(false);

  useEffect(() => {
    const sync = () => setOn(getConsent() === "a1" && !browserOptsOut());
    sync();
    window.addEventListener(CONSENT_EVENT, sync);
    return () => window.removeEventListener(CONSENT_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!on) { removeVisitorId(); return; }
    if (PRIVATE.test(pathname)) return;
    fetch("/api/collect", {
      method: "POST", keepalive: true, headers: { "content-type": "application/json" },
      body: JSON.stringify({ vid: visitorId(), path: pathname, source: source() }),
    }).catch(() => {});
  }, [on, pathname]);

  return null;
}
