import { supabase } from "./supabase";
import { must } from "./useLoad";

export async function loadCore(centreId, month, { withPayments = true } = {}) {
  const [teachers, groups, students, enrollments, payments] = await Promise.all([
    supabase.from("teachers").select("*").eq("centre_id", centreId).order("name").then(must),
    supabase.from("groups").select("*").eq("centre_id", centreId).eq("active", true).order("subject").then(must),
    supabase.from("students").select("*").eq("centre_id", centreId).eq("active", true).order("name").then(must),
    supabase.from("enrollments").select("*").eq("centre_id", centreId).then(must),
    withPayments
      ? supabase.from("payments").select("*").eq("centre_id", centreId).eq("month", month).then(must)
      : Promise.resolve([]),
  ]);
  const byId = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
  const paid = Object.fromEntries(payments.map((p) => [`${p.student_id}|${p.group_id}`, p]));
  const G = byId(groups), S = byId(students), T = byId(teachers);
  const lines = enrollments
    // An enrollment only counts from its start month (older months are not owed).
    .filter((e) => G[e.group_id] && S[e.student_id] && (!e.start_month || e.start_month <= month))
    .map((e) => ({ key: `${e.student_id}|${e.group_id}`, s: S[e.student_id], g: G[e.group_id], p: paid[`${e.student_id}|${e.group_id}`] || null }));
  return { teachers, groups, students, enrollments, payments, lines, G, S, T };
}
