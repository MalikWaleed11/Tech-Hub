import type { MetadataRoute } from "next";
import { PROJECTS } from "@/config/projects";
import { localizedPath, SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/order/website", "/privacy", "/terms", ...PROJECTS.map((p) => `/work/${p.slug}`)];
  return pages.map((path) => ({
    url: `${SITE_URL}${localizedPath("en", path)}`,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path.startsWith("/order") ? 0.8 : 0.4,
    alternates: {
      languages: {
        en: `${SITE_URL}${localizedPath("en", path)}`,
        ar: `${SITE_URL}${localizedPath("ar", path)}`,
      },
    },
  }));
}
