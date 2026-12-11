"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import { useLoad, must } from "@/lib/useLoad";
import { loadCore } from "@/lib/data";
import { currentMonth, isoDate } from "@/lib/utils";

export default function AttendancePage() {
  return <Suspense fallback={null}><Attendance /></Suspense>;
}

function Attendance() {
  const { member, toast } = useApp();
  const { t } = useI18n();
  const params = useSearchParams();
  const [core, , loading, error] = useLoad(() => loadCore(member.centre.id, currentMonth(), { withPayments: false }), [member.centre.id]);
  const [gid, setGid] = useState(params.get("g") || "");
  const [day, setDay] = useState(isoDate());
  const [marks, setMarks] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!core || gid) return;
    const dow = new Date().getDay();
    const g = core.groups.find((x) => (x.days || []).includes(dow)) || core.groups[0];
    if (g) setGid(g.id);
  }, [core, gid]);

  const students = core && gid ? core.enrollments.filter((e) => e.group_id === gid).map((e) => core.S[e.student_id]).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name)) : [];

  useEffect(() => {
    if (!core || !gid) return;
    let alive = true;
    supabase.from("attendance").select("student_id, present").eq("group_id", gid).eq("day", day).then(must).then((rows) => {
      if (!alive) return;
      const m = {};
      core.enrollments.filter((e) => e.group_id === gid).forEach((e) => { m[e.student_id] = true; });
      rows.forEach((r) => { m[r.student_id] = r.present; });
      setMarks(m);
    }).catch((e) => toast(e.message));
    return () => { alive = false; };
  }, [core, gid, day, toast]);

  async function save() {
    setBusy(true);
    const rows = students.map((s) => ({ centre_id: member.centre.id, group_id: gid, student_id: s.id, day, present: marks[s.id] !== false }));
    const { error } = await supabase.from("attendance").upsert(rows, { onConflict: "group_id,student_id,day" });
    setBusy(false);
    toast(error ? error.message : t.saved);
  }

  if (error) return <p className="err">{error}</p>;
  if (loading && !core) return <p className="lbl">{t.loading}</p>;
  if (!core.groups.length) return <><h1>{t.attendance}</h1><p className="empty">{t.noGroups}</p></>;
  const g = core.G[gid];
  const present = students.filter((s) => marks[s.id] !== false).length;

  return (
    <>
      <h1>{t.attendance}</h1>
      <div className="tools">
        <select aria-label={t.chooseGroup} value={gid} onChange={(e) => setGid(e.target.value)}>
          {core.groups.map((x) => <option key={x.id} value={x.id}>{x.subject} — {(x.days || []).map((d) => t.days[d]).join("/")} {x.start_time || ""}</option>)}
        </select>
        <input type="date" aria-label={t.date} value={day} max={isoDate()} onChange={(e) => setDay(e.target.value)} />
      </div>
      <div className="card">
        <div className="row"><span className="grow lbl">{g ? (core.T[g.teacher_id]?.name || t.noTeacher) : ""} · {present}/{students.length} {t.present.toLowerCase()}</span></div>
        {!students.length && <p className="empty">{t.noStudents}</p>}
        {students.map((s) => {
          const p = marks[s.id] !== false;
          return (
            <div className="row" key={s.id}>
              <span className="grow">{s.name}</span>
              <button className={`tog ${p ? "p" : "a"}`} aria-pressed={p} onClick={() => setMarks((m) => ({ ...m, [s.id]: !p }))}>{p ? t.present : t.absent}</button>
            </div>
          );
        })}
        {!!students.length && <div className="btns"><button className="pri" disabled={busy} onClick={save}>{t.saveAttendance}</button></div>}
      </div>
    </>
  );
}
