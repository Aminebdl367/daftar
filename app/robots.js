import { SITE_URL } from "@/lib/site";

// Crawlers may read every page. Signed-in screens hold no data in their HTML
// (everything loads after sign-in), so there is nothing private to hide here.
export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
