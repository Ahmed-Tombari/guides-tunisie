"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { adminFetch, SessionExpired } from "@/lib/adminApi";

export default function SecurityPage() {
  const router = useRouter();
  const [me, setMe] = useState<any>(null);
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = () => adminFetch("/auth/admin/me").then(setMe).catch((e) => { if (e instanceof SessionExpired) router.push("/admin/login"); });
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function run(fn: () => Promise<any>, okText: string, then?: () => void) {
    setMsg(null);
    try { await fn(); setMsg({ ok: true, text: okText }); then?.(); await load(); }
    catch (e: any) { if (e instanceof SessionExpired) router.push("/admin/login"); else setMsg({ ok: false, text: e.message }); }
  }
  const form = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); return Object.fromEntries(new FormData(e.currentTarget).entries()); };

  if (!me) return <p className="p-8">Loading…</p>;
  return (
    <div className="max-w-2xl mx-auto p-8 space-y-8">
      <Link href="/admin" className="text-sm font-semibold text-blue hover:underline">← Back to dashboard</Link>
      <h1 className="font-serif text-3xl text-night">Account security</h1>
      <p className="text-sm text-muted">Signed in as {me.email} ({me.role.replace("_", " ").toLowerCase()}).</p>
      <div aria-live="polite">{msg && <p role={msg.ok ? "status" : "alert"} className={`text-sm font-semibold ${msg.ok ? "text-palm" : "text-pom"}`}>{msg.text}</p>}</div>

      <section className="bg-white border border-line rounded-2xl p-6 space-y-4">
        <h2 className="font-semibold text-night">Two-factor authentication {me.totpEnabled ? "✓ on" : "(off)"}</h2>
        {!me.totpEnabled && !setup && (
          <>
            <p className="text-sm text-muted">Adds a 6-digit code from an authenticator app (Google Authenticator, Microsoft Authenticator, 1Password…) to every sign-in. Strongly recommended.</p>
            <button className="btn btn-primary" onClick={() => run(async () => setSetup(await adminFetch("/auth/admin/2fa/setup", { method: "POST" })), "Setup started.")}>Set up</button>
          </>
        )}
        {!me.totpEnabled && setup && (
          <form className="space-y-3" onSubmit={(e) => { const d: any = form(e); run(() => adminFetch("/auth/admin/2fa/enable", { method: "POST", body: JSON.stringify({ code: d.code }) }), "Two-factor authentication is on.", () => setSetup(null)); }}>
            <p className="text-sm">In your authenticator app choose <b>Add account → Enter a setup key</b> and type this key (or <a className="text-blue underline" href={setup.uri}>open it directly on a phone</a>):</p>
            <code className="block bg-surface rounded-lg p-3 text-sm tracking-widest break-all select-all" dir="ltr">{setup.secret}</code>
            <input name="code" inputMode="numeric" pattern="\d{6}" maxLength={6} required placeholder="6-digit code" aria-label="6-digit code" className="field max-w-[200px]" autoComplete="off" />
            <div><button className="btn btn-primary">Confirm and turn on</button></div>
          </form>
        )}
        {me.totpEnabled && (
          <form className="space-y-3" onSubmit={(e) => { const d: any = form(e); run(() => adminFetch("/auth/admin/2fa/disable", { method: "POST", body: JSON.stringify(d) }), "Two-factor authentication is off."); }}>
            <p className="text-sm text-muted">To turn it off, confirm with your password and a current code.</p>
            <input name="password" type="password" required placeholder="Password" aria-label="Password" className="field max-w-xs" autoComplete="current-password" />
            <input name="code" inputMode="numeric" pattern="\d{6}" maxLength={6} required placeholder="6-digit code" aria-label="6-digit code" className="field max-w-[200px]" autoComplete="off" />
            <div><button className="btn btn-outline">Turn off</button></div>
          </form>
        )}
      </section>

      <section className="bg-white border border-line rounded-2xl p-6">
        <h2 className="font-semibold text-night mb-3">Change password</h2>
        <form className="space-y-3" onSubmit={(e) => { const d: any = form(e); const f = e.currentTarget; run(() => adminFetch("/auth/admin/change-password", { method: "POST", body: JSON.stringify({ current: d.current, next: d.next }) }), "Password changed. Your other devices were signed out.", () => f.reset()); }}>
          <input name="current" type="password" required placeholder="Current password" aria-label="Current password" className="field max-w-xs" autoComplete="current-password" />
          <input name="next" type="password" required minLength={12} placeholder="New password (12+ characters)" aria-label="New password" className="field max-w-xs" autoComplete="new-password" />
          <div><button className="btn btn-primary">Change password</button></div>
        </form>
      </section>

      <section className="bg-white border border-line rounded-2xl p-6">
        <h2 className="font-semibold text-night mb-2">Sign out everywhere</h2>
        <p className="text-sm text-muted mb-3">Ends every session on every device, including this one. Use it if a device is lost.</p>
        <button className="btn btn-outline" onClick={() => run(() => adminFetch("/auth/admin/logout-all", { method: "POST" }), "Signed out.", () => router.push("/admin/login"))}>Sign out of all devices</button>
      </section>
    </div>
  );
}
