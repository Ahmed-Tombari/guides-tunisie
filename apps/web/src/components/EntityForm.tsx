"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { adminFetch, SessionExpired } from "@/lib/adminApi";
import { Field, Schema } from "@/lib/adminSchemas";
import ImageField from "./ImageField";
import { SEGMENTS } from "@/lib/segments";

const LANGS: [string, string][] = [["fr", "Français"], ["en", "English"], ["de", "Deutsch"], ["ar", "العربية"]];

export default function EntityForm({ kind, id, schema }: { kind: string; id: string; schema: Schema }) {
  const router = useRouter();
  const creating = id === "new";
  const [values, setValues] = useState<Record<string, any>>(schema.defaults);
  const [loading, setLoading] = useState(!creating);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [rel, setRel] = useState<Record<string, { value: string; label: string }[]>>({});

  useEffect(() => {
    if (creating) return;
    (async () => {
      try {
        const data = await adminFetch(schema.listPath!);
        const row = schema.single ? data : data.find((r: any) => r.id === id);
        if (!row) throw new Error("Not found");
        setValues(row);
      } catch (e: any) {
        if (e instanceof SessionExpired) { router.push("/admin/login"); return; }
        setError(e.message);
      } finally { setLoading(false); }
    })();
  }, [creating, id, router, schema]);

  // Choices for dropdowns that point at other records (e.g. a tour's destination).
  useEffect(() => {
    schema.fields.filter((f) => f.type === "relation" && f.optionsPath).forEach((f) => {
      adminFetch(f.optionsPath!)
        .then((rows: any[]) => setRel((r) => ({ ...r, [f.name]: rows.map((x) => ({ value: x.id, label: x.name?.fr || x.title?.fr || x.slug })) })))
        .catch(() => {});
    });
  }, [schema]);

  const set = (name: string, v: any) => { setSaved(false); setValues((s) => ({ ...s, [name]: v })); };

  // Tell the editor which translations are still empty (the brief asks for completion indicators).
  const missing = useMemo(() => {
    const m: Record<string, string[]> = {};
    for (const f of schema.fields) if (f.type === "i18n" || f.type === "i18n-area")
      m[f.name] = LANGS.map(([l]) => l).filter((l) => !(values[f.name]?.[l] ?? "").trim());
    return m;
  }, [values, schema]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError(""); setSaved(false);
    const body: any = {};
    for (const f of schema.fields) {
      if (f.lockedAfterCreate && !creating) continue;
      let v = values[f.name];
      if (f.type === "number") v = v === "" || v == null ? 0 : Number(v);
      if (f.type === "list") v = Array.isArray(v) ? v : String(v ?? "").split(",").map((x) => x.trim()).filter(Boolean);
      if ((f.type === "url" || f.type === "image") && !v) continue;
      if (f.type === "date" && !v) v = null;
      if (f.type === "relation") v = v ? v : null;
      if (f.type === "slugs") v = { fr: "", en: "", de: "", ar: "", ...(v ?? {}) };
      if (v !== undefined) body[f.name] = v;
    }
    try {
      if (schema.single) await adminFetch(schema.itemPath, { method: "PATCH", body: JSON.stringify(body) });
      else if (creating) await adminFetch(schema.itemPath, { method: "POST", body: JSON.stringify(body) });
      else await adminFetch(`${schema.itemPath}/${id}`, { method: "PATCH", body: JSON.stringify(body) });
      if (creating) { router.push("/admin"); return; }
      setSaved(true);
    } catch (e: any) {
      if (e instanceof SessionExpired) { router.push("/admin/login"); return; }
      setError(e.message);
    } finally { setSaving(false); }
  }

  const label = "block text-sm font-semibold text-night mb-1";
  const help = "text-xs text-muted mt-1";

  function renderField(f: Field) {
    const v = values[f.name];
    const idAttr = `f_${f.name}`;
    if (f.type === "i18n" || f.type === "i18n-area") {
      return (
        <fieldset key={f.name} className="border border-line rounded-xl p-4 bg-white">
          <legend className="px-2 text-sm font-semibold text-night">{f.label}{f.required && " *"}</legend>
          <div className="grid md:grid-cols-2 gap-3">
            {LANGS.map(([l, name]) => {
              const common = {
                id: `${idAttr}_${l}`, value: v?.[l] ?? "", dir: l === "ar" ? "rtl" : "ltr", lang: l,
                onChange: (e: any) => set(f.name, { ...(v ?? {}), [l]: e.target.value }), className: "field",
              } as any;
              return (
                <div key={l}>
                  <label htmlFor={common.id} className="text-xs text-muted">{name}</label>
                  {f.type === "i18n" ? <input {...common} maxLength={f.maxLength ?? 200} /> : <textarea {...common} rows={f.rows ?? 4} maxLength={f.maxLength ?? 5000} />}
                </div>
              );
            })}
          </div>
          {f.help && <p className={help}>{f.help}</p>}
          {missing[f.name]?.length > 0 && (
            <p className="text-xs text-terra mt-2">Missing: {missing[f.name].join(", ")}. Visitors in those languages will see the French text.</p>
          )}
        </fieldset>
      );
    }
    if (f.type === "slugs") {
      const sec = f.section!;
      return (
        <fieldset key={f.name} className="border border-line rounded-xl p-4 bg-white">
          <legend className="px-2 text-sm font-semibold text-night">{f.label}</legend>
          <div className="grid md:grid-cols-2 gap-3">
            {LANGS.map(([l, name]) => (
              <div key={l}>
                <label htmlFor={`${idAttr}_${l}`} className="text-xs text-muted">{name}</label>
                <input id={`${idAttr}_${l}`} className="field" dir={l === "ar" ? "rtl" : "ltr"} lang={l} maxLength={80}
                  value={v?.[l] ?? ""} onChange={(e) => set(f.name, { ...(v ?? {}), [l]: e.target.value })} />
                <p className="text-xs text-muted mt-1 break-all" dir="ltr">/{l}/{SEGMENTS[sec][l as "fr" | "en" | "de" | "ar"]}/{v?.[l] || values.slug || "…"}</p>
              </div>
            ))}
          </div>
          {f.help && <p className={help}>{f.help}</p>}
        </fieldset>
      );
    }
    if (f.type === "image")
      return <ImageField key={f.name} id={idAttr} label={f.label} required={f.required} value={v ?? ""} onChange={(u) => set(f.name, u)} />;
    if (f.type === "checkbox")
      return (
        <label key={f.name} className="flex items-center gap-2 text-sm font-semibold text-night">
          <input type="checkbox" checked={!!v} onChange={(e) => set(f.name, e.target.checked)} /> {f.label}
        </label>
      );
    const locked = f.lockedAfterCreate && !creating;
    return (
      <div key={f.name}>
        <label htmlFor={idAttr} className={label}>{f.label}{f.required && " *"}</label>
        {f.type === "relation" ? (
          <select id={idAttr} className="field" value={v ?? ""} onChange={(e) => set(f.name, e.target.value)}>
            <option value="">— none —</option>
            {(rel[f.name] ?? []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ) : f.type === "select" ? (
          <select id={idAttr} className="field" value={v ?? ""} onChange={(e) => set(f.name, e.target.value)}>
            {f.options!.map((o) => <option key={o}>{o}</option>)}
          </select>
        ) : (
          <input
            id={idAttr} className="field" disabled={locked}
            type={f.type === "number" ? "number" : f.type === "url" ? "url" : f.type === "date" ? "date" : "text"}
            min={f.type === "number" ? 0 : undefined}
            value={f.type === "list" ? (Array.isArray(v) ? v.join(", ") : v ?? "") : f.type === "date" ? String(v ?? "").slice(0, 10) : v ?? ""}
            onChange={(e) => set(f.name, e.target.value)}
          />
        )}
        {f.help && <p className={help}>{f.help}</p>}
      </div>
    );
  }

  if (loading) return <p className="p-8">Loading…</p>;
  return (
    <div className="max-w-3xl mx-auto p-8">
      <Link href="/admin" className="text-sm font-semibold text-blue hover:underline">← Back to dashboard</Link>
      <h1 className="font-serif text-3xl text-night my-4">{creating ? `New ${schema.title.toLowerCase()}` : `Edit ${schema.title.toLowerCase()}`}</h1>
      <form onSubmit={submit} className="space-y-5">
        {schema.fields.map(renderField)}
        <div aria-live="polite">
          {error && <p role="alert" className="text-pom text-sm">{error}</p>}
          {saved && <p className="text-palm text-sm font-semibold">Saved. The public site will refresh automatically.</p>}
        </div>
        <div className="flex gap-3">
          <button disabled={saving} className="btn btn-primary disabled:opacity-60">{saving ? "Saving…" : creating ? "Create" : "Save changes"}</button>
          <Link href="/admin" className="btn btn-outline">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
