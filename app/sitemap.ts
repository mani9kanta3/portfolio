import type { MetadataRoute } from "next";
import { VISIBLE_PROJECTS } from "@/lib/projects";

const BASE = "https://manikanta.tech";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    { url: BASE, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${BASE}/changelog`, lastModified: now, changeFrequency: "weekly", priority: 0.4 },
    { url: `${BASE}/colophon`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    ...VISIBLE_PROJECTS.map((project) => ({
      url: `${BASE}/work/${project.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
