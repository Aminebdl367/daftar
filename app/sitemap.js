import { SITE_URL } from "@/lib/site";

// Only the public pages belong in the sitemap; the other screens need an account.
export default function sitemap() {
  const languages = { ar: `${SITE_URL}/`, fr: `${SITE_URL}/fr` };
  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1, alternates: { languages } },
    { url: `${SITE_URL}/fr`, changeFrequency: "monthly", priority: 0.9, alternates: { languages } },
    { url: `${SITE_URL}/login`, changeFrequency: "monthly", priority: 0.5 },
  ];
}
