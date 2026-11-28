import type { MetadataRoute } from "next";
import { REGIONS } from "@/lib/ncr";

// ponytail: static pages + region listings only; add per-property URLs if search traffic to listings matters.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.SITE_URL ?? "http://localhost:3000";
  return ["", "/properties", "/how-it-works", "/about", "/contact", "/privacy", ...REGIONS.map((r) => `/properties?region=${r.slug}`)]
    .map((p) => ({ url: base + p }));
}
