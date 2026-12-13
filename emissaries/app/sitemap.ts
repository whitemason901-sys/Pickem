import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/buy", "/sell", "/agents", "/about", "/contact"].map((p) => ({ url: `${site.url}${p}` }));
}
