import { SITE_URL } from "@/lib/site";

// Crawlers may read every page except the parents' private pages (/p/...).
// Signed-in screens hold no data in their HTML (everything loads after sign-in).
export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: "/p/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
