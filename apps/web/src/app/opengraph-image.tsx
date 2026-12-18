import { ImageResponse } from "next/og";

export const runtime = "edge";
// The preview shown when a page is shared (WhatsApp, Facebook, LinkedIn, iMessage…).
// Latin text only: the built-in font has no Arabic glyphs, so the same image serves every language.
export const alt = "Walid Chabbani — Tourist guide in Tunisia";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(135deg, #003248 0%, #007595 100%)", color: "#FFFFFF" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, background: "#FFFFFF", color: "#007595", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, fontWeight: 700 }}>W</div>
          <div style={{ fontSize: 30, opacity: 0.9 }}>Guides touristiques en Tunisie</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1.05 }}>Walid Chabbani</div>
          <div style={{ marginTop: 20, width: 140, height: 6, background: "#ffd230", borderRadius: 4 }} />
          <div style={{ marginTop: 28, fontSize: 38, color: "#E6F4F8" }}>Your personal guide to authentic Tunisia</div>
        </div>
        <div style={{ fontSize: 28, opacity: 0.85 }}>Tourist guide · Guide touristique · Reiseführer</div>
      </div>
    ),
    size
  );
}
