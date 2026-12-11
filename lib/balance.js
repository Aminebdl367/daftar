import { supabase } from "./supabase";
import { must } from "./useLoad";
import { fmt, shortMonth } from "./utils";

// Every month each enrollment still owes (unpaid or paid in part), from its start month to this month.
// Read in pages of 1000 rows, the most the database returns in one go.
export async function loadOwed(centreId) {
  const out = [];
  for (let from = 0; ; from += 1000) {
    const rows = await supabase.rpc("unpaid_months", { p_centre: centreId }).range(from, from + 999).then(must);
    out.push(...rows);
    if (rows.length < 1000) break;
  }
  return summarize(out);
}

// byLine["student|group"] and byStudent[student]: { total, months: [{ group_id, month, fee, paid, due }] }
export function summarize(rows) {
  const byLine = {}, byStudent = {};
  for (const r of rows) {
    const item = { ...r, due: r.fee - r.paid };
    for (const [map, key] of [[byLine, `${r.student_id}|${r.group_id}`], [byStudent, r.student_id]]) {
      const e = (map[key] ||= { total: 0, months: [] });
      e.total += item.due;
      e.months.push(item);
    }
  }
  const total = rows.reduce((a, r) => a + r.fee - r.paid, 0);
  return { rows, byLine, byStudent, total };
}

// "• Maths : nov. 2026, déc. 2026 (4 000 DA)" lines for a reminder message.
export function owedText(entry, G, lang, da) {
  const per = {};
  entry.months.forEach((m) => { (per[m.group_id] ||= []).push(m); });
  return Object.entries(per).map(([gid, ms]) => {
    const sum = ms.reduce((a, m) => a + m.due, 0);
    return `• ${G[gid]?.subject || "?"} : ${ms.map((m) => shortMonth(m.month, lang)).join(lang === "ar" ? "، " : ", ")} (${fmt(sum)} ${da})`;
  }).join("\n");
}

// Months that can still be collected for one entry: those with nothing paid yet
// (a month paid in part stays in the total but already has its receipt).
export const payable = (entry, G) =>
  (entry?.months || []).filter((m) => m.paid === 0 && G[m.group_id]).map((m) => ({ g: G[m.group_id], month: m.month }));
