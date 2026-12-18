"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Locale } from "@/types";
import { ta } from "@/lib/accountStrings";
import { accountFetch } from "@/lib/accountApi";

// Pages opened from an email link. The token is sent in a POST body, never logged as part of an API URL.
export default function TokenPage({ lang, kind, token }: { lang: Locale; kind: "verify" | "reset"; token?: string }) {
  const t = (k: string) => ta(lang, k);
  const [state, setState] = useState<"idle" | "working" | "ok" | "fail">(kind === "verify" ? "working" : "idle");

  useEffect(() => {
    if (kind !== "verify") return;
    if (!token) { setState("fail"); return; }
    accountFetch("/verify-email", { method: "POST", body: JSON.stringify({ token }) })
      .then(() => setState("ok")).catch(() => setState("fail"));
  }, [kind, token]);

  const toLogin = <Link href={`/${lang}/account`} className="btn btn-primary mt-6 inline-flex">{t("to_login")}</Link>;

  if (kind === "verify") {
    return (
      <div className="max-w-md mx-auto text-center" aria-live="polite">
        {state === "working" && <p>{t("verifying")}</p>}
        {state === "ok" && <><p className="text-palm font-semibold">{t("verify_ok")}</p>{toLogin}</>}
        {state === "fail" && <><p className="text-pom font-semibold">{t("verify_fail")}</p>{toLogin}</>}
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto" aria-live="polite">
      {state === "ok" ? (
        <div className="text-center"><p className="text-palm font-semibold">{t("reset_ok")}</p>{toLogin}</div>
      ) : (
        <form className="space-y-4" onSubmit={async (e) => {
          e.preventDefault();
          const password = String(new FormData(e.currentTarget).get("password"));
          setState("working");
          try { await accountFetch("/reset-password", { method: "POST", body: JSON.stringify({ token, password }) }); setState("ok"); }
          catch { setState("fail"); }
        }}>
          {state === "fail" && <p role="alert" className="text-pom text-sm font-semibold">{t("reset_fail")}</p>}
          <input name="password" type="password" required minLength={10} maxLength={128} autoComplete="new-password"
            aria-label={t("reset_title")} placeholder={`${t("reset_title")} — ${t("password_hint")}`} className="field" />
          <button disabled={state === "working"} className="btn btn-primary w-full justify-center disabled:opacity-60">{t("save")}</button>
        </form>
      )}
    </div>
  );
}
