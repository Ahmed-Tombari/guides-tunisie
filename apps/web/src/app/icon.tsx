import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#007595", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 700, borderRadius: 16 }}>
        W
      </div>
    ),
    size
  );
}
