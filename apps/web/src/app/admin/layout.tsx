import "../globals.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/playfair-display/wght-italic.css";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Back office — Walid Chabbani", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body className="bg-[#f7f9fa] font-switzer text-black antialiased">{children}</body>
    </html>
  );
}
