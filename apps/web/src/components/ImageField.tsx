"use client";
import { useRef, useState } from "react";
import { put } from "@vercel/blob/client";
import { adminFetch } from "@/lib/adminApi";
import { shrinkImage } from "@/lib/shrinkImage";

const OK = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX = 8 * 1024 * 1024;       // what the server accepts (after shrinking)
const MAX_ORIGINAL = 40 * 1024 * 1024; // what we are willing to try to shrink

export default function ImageField({
  id, label, value, required, onChange,
}: { id: string; label: string; value: string; required?: boolean; onChange: (url: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function pick(original?: File) {
    if (!original) return;
    setMsg("");
    if (!OK.includes(original.type)) return setMsg("Please choose a JPEG, PNG, WebP or AVIF image.");
    if (original.size > MAX_ORIGINAL) return setMsg("That image is too large (over 40 MB).");
    setBusy(true);
    try {
      const file = await shrinkImage(original); // smaller, faster pages; location data removed
      if (file.size > MAX) { setMsg("That image is still larger than 8 MB after resizing. Please choose a smaller one."); return; }
      const presign = await adminFetch("/media/presign", {
        method: "POST", body: JSON.stringify({ contentType: file.type, size: file.size }),
      });
      if (presign.provider === "vercel-blob") {
        // Direct browser upload to Vercel Blob using the short-lived client token.
        const blob = await put(presign.pathname, file, {
          access: "public",
          token: presign.clientToken,
          contentType: file.type,
        });
        onChange(blob.url);
      } else {
        // Straight to the S3/R2/Supabase bucket: different origin, so no session cookie is sent.
        const putRes = await fetch(presign.uploadUrl, { method: "PUT", headers: presign.headers, body: file });
        if (!putRes.ok) throw new Error(`Storage refused the upload (${putRes.status}). Check the bucket's CORS settings.`);
        onChange(presign.publicUrl);
      }
      setMsg("Uploaded. Remember to save.");
    } catch (e: any) {
      setMsg(e.message === "Failed to fetch" ? "Upload blocked. The bucket probably needs a CORS rule allowing PUT from this site." : e.message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-night mb-1">{label}{required && " *"}</label>
      <div className="flex gap-4 items-start">
        {value ? (
          <img src={value} alt="" className="w-28 h-20 object-cover rounded-lg border border-line shrink-0" />
        ) : (
          <div className="w-28 h-20 rounded-lg border border-dashed border-line grid place-items-center text-xs text-muted shrink-0">No image</div>
        )}
        <div className="flex-1 space-y-2">
          <input ref={input} type="file" accept={OK.join(",")} className="sr-only" id={`${id}_file`} onChange={(e) => pick(e.target.files?.[0])} />
          <label htmlFor={`${id}_file`} className={`btn btn-outline cursor-pointer ${busy ? "opacity-60 pointer-events-none" : ""}`}>
            {busy ? "Uploading…" : value ? "Replace image" : "Upload image"}
          </label>
          <input id={id} type="url" className="field text-xs" placeholder="…or paste an https image link" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
        </div>
      </div>
      <p aria-live="polite" className="text-xs mt-1 text-muted">{msg}</p>
    </div>
  );
}
