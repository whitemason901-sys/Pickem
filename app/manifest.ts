import type { MetadataRoute } from "next";

// Colors match the viewport themeColor and body background in layout.tsx / globals.css.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mortal Lock",
    short_name: "Mortal Lock",
    description: "Weekly NFL picks with friends. Bragging rights only.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0d0d0f",
    theme_color: "#0d0d0f",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
