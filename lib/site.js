// Public address of the site, used for robots.txt, the sitemap and absolute links in metadata.
// On Vercel the production address is provided at build time; NEXT_PUBLIC_SITE_URL can override it
// (for example once a custom domain is connected).
const host = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
export const SITE_URL = host.replace(/\/$/, "");
