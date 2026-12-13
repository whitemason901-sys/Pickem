import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { agents } from "@/content/agents";
import { properties } from "@/content/properties";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/buy", "/sell", "/agents", "/about", "/contact", "/properties"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}` })),
    ...agents.map((a) => ({ url: `${site.url}/agents/${a.slug}` })),
    // Sample listings are excluded so placeholders are never indexed.
    ...properties.filter((p) => !p.sample).map((p) => ({ url: `${site.url}/properties/${p.slug}` })),
  ];
}
