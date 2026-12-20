import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Walid Chabbani — Guide touristique en Tunisie",
    short_name: "Walid Chabbani",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#007595",
    icons: [
      { src: "/icon.png", sizes: "64x64", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
