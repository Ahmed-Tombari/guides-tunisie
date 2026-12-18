"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { adminFetch, SessionExpired } from "@/lib/adminApi";

// Which sections each role may use (the API enforces this too; hiding the rest is just tidiness).
const TABS: [string, string, string[]][] = [
  ["dest", "Destinations", ["SUPER_ADMIN", "EDITOR"]], ["tours", "Tours", ["SUPER_ADMIN", "EDITOR"]],
  ["gallery", "Gallery", ["SUPER_ADMIN", "EDITOR"]], ["reviews", "Reviews", ["SUPER_ADMIN", "MODERATOR"]],
  ["msgs", "Messages", ["SUPER_ADMIN", "MODERATOR"]], ["calls", "Call requests", ["SUPER_ADMIN", "MODERATOR"]],
  ["legal", "Legal pages", ["SUPER_ADMIN", "EDITOR"]],
  ["analytics", "Analytics", ["SUPER_ADMIN"]],
  ["activity", "Activity log", ["SUPER_ADMIN"]],
];
const th = "p-3 text-start font-medium";

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState("");
  const [me, setMe] = useState<any>(null);
  const [error, setError] = useState("");
  const [dest, setDest] = useState<any[]>([]);
  const [tours, setTours] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [photos, setPhotos] = useState<any[]>([]);
  const [msgs, setMsgs] = useState<any[]>([]);
  const [calls, setCalls] = useState<any[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [legal, setLegal] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [days, setDays] = useState(30);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const toLogin = useCallback(() => router.push("/admin/login"), [router]);
  const logout = useCallback(async () => { try { await adminFetch("/auth/admin/logout", { method: "POST" }); } catch {} toLogin(); }, [toLogin]);

  // Who am I? (the cookie is HttpOnly, so the page asks the API)
  useEffect(() => {
    adminFetch("/auth/admin/me")
      .then((u) => { setMe(u); setTab(TABS.find((t) => t[2].includes(u.role))?.[0] ?? ""); })
      .catch((e) => { if (e instanceof SessionExpired) toLogin(); else setError(e.message); });
  }, [toLogin]);

  const call = useCallback(async (path: string, init: RequestInit = {}) => {
    try { return await adminFetch(path, init); }
    catch (e) { if (e instanceof SessionExpired) toLogin(); throw e; }
  }, [toLogin]);

  const loadAll = useCallback(async () => {
    if (!me) return;
    setError("");
    const want = (k: string) => TABS.find((t) => t[0] === k)![2].includes(me.role);
    const load = async (k: string, path: string, set: (v: any[]) => void) => { if (want(k)) { try { set(await call(path)); } catch (e: any) { setError(e.message); } } };
    await Promise.all([
      load("dest", "/destinations/all", setDest), load("tours", "/tours/all", setTours), load("gallery", "/gallery/all", setPhotos),
      load("reviews", "/reviews/all", setReviews), load("msgs", "/contact", setMsgs), load("calls", "/call-requests", setCalls),
      load("activity", "/audit", setActivity), load("legal", "/legal", setLegal),
    ]);
  }, [me, call]);

  useEffect(() => { loadAll(); }, [loadAll]);

  useEffect(() => {
    if (me?.role !== "SUPER_ADMIN" || tab !== "analytics") return;
    setStats(null);
    call(`/analytics/summary?days=${days}`).then(setStats).catch((e) => setError(e.message));
  }, [me, tab, days, call]);

  const act = async (path: string, init: RequestInit) => {
    try { await call(path, init); await loadAll(); } catch (e: any) { setError(e.message); }
  };

  const badge = (s: string) =>
    `text-xs font-bold px-2 py-1 rounded-full ${s === "PUBLISHED" || s === "APPROVED" || s === "CONFIRMED" ? "bg-[#e4f5ec] text-palm" : "bg-[#eef0f2] text-muted"}`;

  const rowActions = (kind: "destinations" | "tours" | "gallery", r: any) => (
    <td className="whitespace-nowrap">
      <button className="text-blue font-semibold me-3" onClick={() => act(`/${kind}/${r.id}`, { method: "PATCH", body: JSON.stringify({ status: r.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED" }) })}>
        {r.status === "PUBLISHED" ? "Unpublish" : "Publish"}</button>
      <Link className="text-blue font-semibold me-3" href={`/admin/edit/${kind}/${r.id}`}>Edit</Link>
      {confirmId === r.id ? (
        <span>
          <button className="text-pom font-bold me-2" onClick={() => { setConfirmId(null); act(`/${kind}/${r.id}`, { method: "DELETE" }); }}>Yes, delete</button>
          <button className="text-muted" onClick={() => setConfirmId(null)}>Cancel</button>
        </span>
      ) : (
        <button className="text-pom font-semibold" onClick={() => setConfirmId(r.id)}>Delete</button>
      )}
    </td>
  );

  const newButton = (kind: string, label: string) => (
    <Link href={`/admin/edit/${kind}/new`} className="btn btn-primary mb-4 inline-flex">{label}</Link>
  );

  return (
    <div className="flex min-h-screen bg-[#f7f9fa]">
      <aside className="w-60 shrink-0 bg-blue text-white p-5">
        <div className="flex items-center gap-3 mb-7 pb-4 border-b border-white/15">
          <span aria-hidden="true" className="w-9 h-9 rounded-xl bg-white text-primary grid place-items-center font-bold text-base">
            W
          </span>
          <div>
            <div className="text-lg font-semibold leading-none">Walid · Admin</div>
            <div className="text-[11px] text-white/75 mt-1">{me?.role?.replace("_", " ") ?? "Loading"}</div>
          </div>
        </div>
        <nav className="space-y-1.5" aria-label="Sections">
          {TABS.filter((t) => me?.role && t[2].includes(me.role)).map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)} aria-current={tab === k}
              className={`block w-full text-start px-3.5 py-2.5 min-h-[44px] rounded-full text-sm font-medium transition-all ${tab === k ? "bg-primary text-white shadow-sm" : "text-white/80 hover:bg-white/10 hover:text-white"}`}>
              {label}
            </button>
          ))}
          <div className="pt-3 mt-3 border-t border-white/15 space-y-1.5">
            <Link href="/admin/security" className="block w-full text-start px-3.5 py-2.5 min-h-[44px] rounded-full text-sm text-white/80 hover:bg-white/10 hover:text-white transition-colors">Security</Link>
            {me?.role !== "MODERATOR" && <Link href="/admin/edit/profile/profile" className="block w-full text-start px-3.5 py-2.5 min-h-[44px] rounded-full text-sm text-white/80 hover:bg-white/10 hover:text-white transition-colors">My profile</Link>}
            <button onClick={logout} className="block w-full text-start px-3.5 py-2.5 rounded-full text-sm text-white/65 hover:text-white hover:bg-white/10 transition-colors mt-4">Sign out</button>
          </div>
        </nav>
      </aside>

      <main className="flex-1 p-6 sm:p-8 overflow-x-auto">
        <p className="inline-flex items-center gap-2 text-xs font-semibold text-green bg-green/10 border border-green/25 px-3.5 py-1.5 rounded-full mb-6">
          <span aria-hidden="true" className="w-2 h-2 rounded-full bg-green" />
          Changes you publish appear on the public site automatically.
        </p>
        {error && <p role="alert" className="text-pom text-sm mb-4">{error}</p>}

        {tab === "dest" && (<>
          {newButton("destinations", "New destination")}
          <table className="w-full text-sm bg-white rounded-xl overflow-hidden">
            <thead><tr className="text-muted border-b"><th className={th}>Name</th><th className={th}>Region</th><th className={th}>From €</th><th className={th}>Status</th><th /></tr></thead>
            <tbody>{dest.map((d) => (
              <tr key={d.id} className="border-b">
                <td className="p-3 font-semibold">{d.name?.fr}</td><td>{d.region}</td><td>€{d.fromPrice}</td>
                <td><span className={badge(d.status)}>{d.status}</span></td>
                {rowActions("destinations", d)}
              </tr>))}</tbody>
          </table></>
        )}

        {tab === "tours" && (<>
          {newButton("tours", "New tour")}
          <table className="w-full text-sm bg-white rounded-xl overflow-hidden">
            <thead><tr className="text-muted border-b"><th className={th}>Tour</th><th className={th}>Destination</th><th className={th}>Duration</th><th className={th}>Price</th><th className={th}>Status</th><th /></tr></thead>
            <tbody>{tours.map((t) => (
              <tr key={t.id} className="border-b">
                <td className="p-3 font-semibold">{t.title?.fr}</td><td>{t.destinationRef?.name?.fr ?? t.destination ?? "—"}</td><td>{t.duration}</td><td>€{t.price}</td>
                <td><span className={badge(t.status)}>{t.status}</span></td>
                {rowActions("tours", t)}
              </tr>))}</tbody>
          </table></>
        )}

        {tab === "gallery" && (<>
          {newButton("gallery", "Add photo")}
          <table className="w-full text-sm bg-white rounded-xl overflow-hidden">
            <thead><tr className="text-muted border-b"><th className={th}>Photo</th><th className={th}>Description</th><th className={th}>Destination</th><th className={th}>Consent</th><th className={th}>Status</th><th /></tr></thead>
            <tbody>{photos.map((p) => (
              <tr key={p.id} className="border-b align-middle">
                <td className="p-3"><img src={p.url} alt="" className="w-20 h-14 object-cover rounded-lg" /></td>
                <td className="max-w-xs">{p.alt?.fr}</td><td>{p.destination}</td>
                <td><span className={`text-xs font-bold px-2 py-1 rounded-full ${p.consent === "OBTAINED" || p.consent === "NOT_REQUIRED" ? "bg-[#e4f5ec] text-palm" : "bg-[#fbeaea] text-pom"}`}>{p.consent.replace("_", " ")}</span></td>
                <td><span className={badge(p.status)}>{p.status}</span></td>
                {rowActions("gallery", p)}
              </tr>))}</tbody>
          </table></>
        )}

        {tab === "legal" && (
          <>
            <p className="text-sm text-muted mb-4">These pages are linked from the footer, the cookie banner and the sign-up form. Have a legal professional review them and fill in the [bracketed placeholders] before launch.</p>
            <table className="w-full text-sm bg-white rounded-xl overflow-hidden">
              <thead><tr className="text-muted border-b"><th className={th}>Page</th><th className={th}>Address</th><th className={th}>Last edited</th><th /></tr></thead>
              <tbody>{legal.map((p) => (
                <tr key={p.id} className="border-b">
                  <td className="p-3 font-semibold">{p.title?.fr}</td><td className="font-mono text-xs">/legal/{p.slug}</td>
                  <td>{new Date(p.updatedAt).toLocaleDateString()}</td>
                  <td><Link className="text-blue font-semibold" href={`/admin/edit/legal/${p.id}`}>Edit</Link></td>
                </tr>))}</tbody>
            </table>
          </>
        )}

        {tab === "analytics" && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <label htmlFor="days" className="text-sm font-semibold">Period</label>
              <select id="days" className="field !w-auto" value={days} onChange={(e) => setDays(Number(e.target.value))}>
                {[7, 30, 90, 365].map((d) => <option key={d} value={d}>Last {d} days</option>)}
              </select>
              <span className="text-xs text-muted">Only visitors who accepted analytics are counted. No names, emails or IP addresses are stored.</span>
            </div>
            {!stats ? <p>Loading…</p> : (<>
              <dl className="grid grid-cols-2 md:grid-cols-6 gap-3">
                {([["Page views", stats.pageViews], ["Visitors", stats.uniqueVisitors], ["Contact messages", stats.conversions.contacts], ["Call requests", stats.conversions.calls], ["Sign-ups", stats.conversions.signups], ["Reviews", stats.conversions.reviews]] as [string, number][]).map(([k, v]) => (
                  <div key={k} className="bg-white rounded-xl p-4"><dt className="text-xs text-muted">{k}</dt><dd className="font-serif text-3xl text-night">{v}</dd></div>
                ))}
              </dl>
              {stats.daily.length > 0 && (() => { const max = Math.max(...stats.daily.map((d: any) => d.views)); return (
                <div className="bg-white rounded-xl p-4">
                  <h3 className="text-sm font-semibold mb-3">Page views per day</h3>
                  <div className="flex items-end gap-1 h-32" role="img" aria-label="Page views per day">
                    {stats.daily.map((d: any) => <div key={d.date} title={`${d.date}: ${d.views} views, ${d.visitors} visitors`} className="flex-1 bg-turq rounded-t min-w-[3px]" style={{ height: `${Math.max(4, (d.views / max) * 100)}%` }} />)}
                  </div>
                </div>); })()}
              <div className="grid md:grid-cols-2 gap-4">
                {([["Countries", stats.countries], ["Languages", stats.locales], ["Devices", stats.devices], ["Traffic sources", stats.sources], ["Most viewed pages", stats.pages]] as [string, any[]][]).map(([title, rows]) => {
                  const max = Math.max(1, ...rows.map((r) => r.count));
                  return (
                    <div key={title} className="bg-white rounded-xl p-4">
                      <h3 className="text-sm font-semibold mb-3">{title}</h3>
                      {rows.length === 0 && <p className="text-sm text-muted">No data yet.</p>}
                      <ul className="space-y-2">{rows.map((r) => (
                        <li key={r.name} className="text-sm">
                          <div className="flex justify-between"><span className="truncate me-2" dir="ltr">{r.name}</span><b>{r.count}</b></div>
                          <div className="h-1.5 bg-surface rounded"><div className="h-1.5 bg-blue rounded" style={{ width: `${(r.count / max) * 100}%` }} /></div>
                        </li>))}</ul>
                    </div>);
                })}
              </div>
              {stats.truncated && <p className="text-sm text-terra">Showing the first 100,000 events of this period.</p>}
            </>)}
          </div>
        )}

        {tab === "activity" && (
          <table className="w-full text-sm bg-white rounded-xl overflow-hidden">
            <thead><tr className="text-muted border-b"><th className={th}>When</th><th className={th}>Who</th><th className={th}>Action</th><th className={th}>Item</th><th className={th}>IP ref.</th></tr></thead>
            <tbody>{activity.map((a) => (
              <tr key={a.id} className={`border-b ${a.ok ? "" : "bg-[#fbeaea]"}`}>
                <td className="p-3 whitespace-nowrap">{new Date(a.createdAt).toLocaleString()}</td><td>{a.userEmail}</td>
                <td className="font-mono text-xs">{a.action}</td><td className="font-mono text-xs">{a.entityId ?? a.entity}</td><td className="font-mono text-xs">{a.ipHash}</td>
              </tr>))}</tbody>
          </table>
        )}

        {tab === "reviews" && (
          <table className="w-full text-sm bg-white rounded-xl overflow-hidden">
            <thead><tr className="text-muted border-b"><th className={th}>Name</th><th className={th}>Country</th><th className={th}>Rating</th><th className={th}>Review</th><th className={th}>Status</th><th /></tr></thead>
            <tbody>{reviews.map((r) => (
              <tr key={r.id} className="border-b align-top">
                <td className="p-3 font-semibold">{r.name}</td><td>{r.country}</td><td className="text-gold">{"★".repeat(r.rating)}</td>
                <td className="max-w-xs">{r.text}</td><td><span className={badge(r.status)}>{r.status}</span>{r.verified && <span className="block text-xs text-palm font-bold mt-1">✓ Verified customer</span>}</td>
                <td className="whitespace-nowrap">
                  <button className="text-blue font-semibold me-3" onClick={() => act(`/reviews/${r.id}/verified`, { method: "PATCH", body: JSON.stringify({ verified: !r.verified }) })}>{r.verified ? "Remove ✓" : "Mark verified"}</button>
                  {r.status === "PENDING" && (<>
                  <button className="text-palm font-semibold me-3" onClick={() => act(`/reviews/${r.id}/approve`, { method: "PATCH" })}>Approve</button>
                  <button className="text-pom font-semibold" onClick={() => act(`/reviews/${r.id}/reject`, { method: "PATCH" })}>Reject</button>
                </>)}</td>
              </tr>))}</tbody>
          </table>
        )}

        {tab === "msgs" && (
          <table className="w-full text-sm bg-white rounded-xl overflow-hidden">
            <thead><tr className="text-muted border-b"><th className={th}>Name</th><th className={th}>Email</th><th className={th}>Country</th><th className={th}>Destination</th><th className={th}>Message</th><th className={th}>Status</th><th /></tr></thead>
            <tbody>{msgs.map((m) => (
              <tr key={m.id} className="border-b align-top">
                <td className="p-3 font-semibold">{m.name}</td><td><a className="text-blue" href={`mailto:${m.email}`}>{m.email}</a></td>
                <td>{m.country}</td><td>{m.destination}</td><td className="max-w-xs">{m.message}</td><td>{m.status}</td>
                <td className="whitespace-nowrap">
                  {m.status === "NEW" && <button className="text-blue font-semibold me-3" onClick={() => act(`/contact/${m.id}`, { method: "PATCH", body: JSON.stringify({ status: "REPLIED" }) })}>Mark replied</button>}
                  {m.status !== "COMPLETED" && m.status !== "NEW" && <button className="text-palm font-semibold" onClick={() => act(`/contact/${m.id}`, { method: "PATCH", body: JSON.stringify({ status: "COMPLETED" }) })}>Mark completed</button>}
                </td>
              </tr>))}</tbody>
          </table>
        )}

        {tab === "calls" && (
          <table className="w-full text-sm bg-white rounded-xl overflow-hidden">
            <thead><tr className="text-muted border-b"><th className={th}>Name</th><th className={th}>Email</th><th className={th}>Phone</th><th className={th}>Date</th><th className={th}>Method</th><th className={th}>Status</th><th /></tr></thead>
            <tbody>{calls.map((c) => (
              <tr key={c.id} className="border-b">
                <td className="p-3 font-semibold">{c.name}</td><td>{c.email}</td><td dir="ltr">{c.phone}</td><td>{c.date}</td><td>{c.method}</td>
                <td><span className={badge(c.status)}>{c.status}</span></td>
                <td className="whitespace-nowrap">
                  {c.status !== "CONFIRMED" && c.status !== "COMPLETED" && <button className="text-palm font-semibold" onClick={() => act(`/call-requests/${c.id}/confirm`, { method: "PATCH" })}>Confirm</button>}
                  {c.status === "CONFIRMED" && <button className="text-palm font-semibold" onClick={() => act(`/call-requests/${c.id}/complete`, { method: "PATCH" })}>Mark completed</button>}
                </td>
              </tr>))}</tbody>
          </table>
        )}
      </main>
    </div>
  );
}
