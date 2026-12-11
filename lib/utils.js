const pad = (n) => String(n).padStart(2, "0");
export const isoDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const currentMonth = () => isoDate().slice(0, 7);
export const fmt = (n) => Math.round(Number(n) || 0).toLocaleString("fr-FR").replace(/ | /g, " ");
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
