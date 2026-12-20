"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [needCode, setNeedCode] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErr("");
    const f = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/v1/auth/admin/login", {
        method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: f.get("email"), password: f.get("password"), code: f.get("code") || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { router.push("/admin"); router.refresh(); return; }
      if (data?.message === "TOTP_REQUIRED") { setNeedCode(true); setErr("Enter the 6-digit code from your authenticator app."); }
      else if (res.status >= 500 || res.status === 404) setErr(`Server error (${res.status}). Check the API service logs in Vercel.`);
      else setErr(needCode ? "Invalid code, or too many attempts." : "Wrong email or password, or the account is temporarily locked.");
    } catch { setErr("Could not reach the server."); }
    setBusy(false);
  }

  return (
    <div className="min-h-screen grid place-items-center bg-blue px-4">
      <form onSubmit={submit} className="bg-white border border-gray-light rounded-3xl p-8 w-[380px] max-w-[94vw] space-y-4 shadow-4xl animate-dialog-pop">
        <div className="flex items-center gap-3 mb-2">
          <span aria-hidden="true" className="w-10 h-10 rounded-xl bg-primary text-white grid place-items-center font-bold text-lg">
            W
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-black leading-none">Back office</h1>
            <p className="text-xs text-gray mt-1">Walid Chabbani · Tunisia</p>
          </div>
        </div>
        {err && <p role="alert" className="bg-red/10 border border-red/30 text-red rounded-xl px-3 py-2.5 text-sm font-medium">{err}</p>}
        <input name="email" type="email" required autoComplete="username" aria-label="Email" placeholder="Email" className="field" />
        <input name="password" type="password" required autoComplete="current-password" aria-label="Password" placeholder="Password" className="field" />
        {needCode && (
          <input name="code" inputMode="numeric" pattern="\d{6}" maxLength={6} required autoFocus autoComplete="one-time-code"
            aria-label="6-digit code" placeholder="123456" className="field tracking-widest text-center" />
        )}
        <button disabled={busy} className="btn btn-primary w-full justify-center disabled:opacity-60">Sign in</button>
      </form>
    </div>
  );
}
