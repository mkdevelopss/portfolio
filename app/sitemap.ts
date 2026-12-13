import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/utils";
import { getSettings } from "@/lib/store";
import { applyProjectOverrides } from "@/lib/content";

/** Public routes are indexable and project pages receive their own sitemap entries. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl() || "https://muzammil-khalid.vercel.app";
  const projects = applyProjectOverrides(await getSettings());
  return [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    { url: siteUrl + "/recruiter", changeFrequency: "monthly", priority: .85 },
    { url: siteUrl + "/cinema", changeFrequency: "monthly", priority: .8 },
    { url: siteUrl + "/os", changeFrequency: "monthly", priority: .8 },
    ...projects.map((project) => ({
      url: siteUrl + "/projects/" + project.slug,
      changeFrequency: "monthly" as const,
      priority: project.featured ? 0.85 : 0.7,
    })),
  ];
}
