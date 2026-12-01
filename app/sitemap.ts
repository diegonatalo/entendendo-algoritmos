import type { MetadataRoute } from "next";
import { chapters } from "@/lib/chapters";
import { CONTENT_UPDATED_AT, SITE_URL } from "@/lib/site";

// a home e todas as páginas registradas em chapters.ts; página nova entra sozinha
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(CONTENT_UPDATED_AT);
  const routes = ["/", "/app", ...chapters.map((c) => c.href)];
  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified,
  }));
}
