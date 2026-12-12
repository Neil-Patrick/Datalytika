import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * /sitemap.xml: the site is one page. No lastmod (a build date would claim a
 * change on every deploy, and Google ignores lastmod it can't trust), and no
 * priority or changefreq (Google ignores both).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL }];
}
