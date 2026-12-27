const pad = (n) => String(n).padStart(2, "0");
export const isoDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const currentMonth = () => isoDate().slice(0, 7);
// Thousands are separated by a no-break space (U+00A0): with a plain space, right-to-left Arabic text
// splits the number and shows "170 500" as "500 170".
export const fmt = (n) => Math.round(Number(n) || 0).toLocaleString("fr-FR").replace(/\s/g, "\u00a0");
export const monthLabel = (m, lang) => {
  const [y, mo] = m.split("-").map(Number);
  return new Date(y, mo - 1, 1).toLocaleDateString(lang === "ar" ? "ar-DZ" : "fr-FR", { month: "long", year: "numeric" });
};
export const shiftMonth = (m, delta) => {
  const [y, mo] = m.split("-").map(Number);
  const d = new Date(y, mo - 1 + delta, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};
export const monthRange = (m) => {
  const [y, mo] = m.split("-").map(Number);
  return [`${m}-01`, isoDate(new Date(y, mo, 0))];
};
export const waLink = (phone, text) => {
  const digits = String(phone || "").replace(/\D/g, "");
  const intl = digits.startsWith("213") ? digits : digits.replace(/^0/, "213");
  return `https://wa.me/${intl}?text=${encodeURIComponent(text)}`;
};
export const shortMonth = (m, lang) => {
  const [y, mo] = m.split("-").map(Number);
  return new Date(y, mo - 1, 1).toLocaleDateString(lang === "ar" ? "ar-DZ" : "fr-FR", { month: "short", year: "numeric" });
};
export const shortDate = (d, lang) => new Date(d).toLocaleDateString(lang === "ar" ? "ar-DZ" : "fr-FR", { day: "numeric", month: "short" });

// Address of a student's private page for parents. Uses the site's public address when one is set
// (for example a custom domain), otherwise the address the app is open on.
export const parentUrl = (token) => {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== "undefined" ? window.location.origin : "")).replace(/\/$/, "");
  return `${base}/p/${token}`;
};
// Short code printed under the QR, typed by hand when a phone cannot scan.
export const cardCode = (token) => String(token || "").slice(0, 8).toUpperCase();
