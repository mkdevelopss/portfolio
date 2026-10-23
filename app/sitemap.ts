import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/utils";

/** Empty until a production URL is configured, because a sitemap needs absolute URLs. */
export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  return siteUrl ? [{ url: siteUrl, changeFrequency: "monthly", priority: 1 }] : [];
}
