import { SITE_URL } from "@/lib/site";

// Only the public page belongs in the sitemap; the other screens need an account.
export default function sitemap() {
  return [{ url: `${SITE_URL}/login`, changeFrequency: "monthly", priority: 1 }];
}
