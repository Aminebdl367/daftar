"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import { useLoad, must } from "@/lib/useLoad";
import { loadCore } from "@/lib/data";
import { currentMonth, isoDate } from "@/lib/utils";
import Icon, { subjectIcon } from "@/components/Icon";
import { Avatar, Empty, ErrorBox, Loading, PageHead } from "@/components/ui";
import ScanModal from "@/components/ScanModal";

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
  const [scanning, setScanning] = useState(false);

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

  async function save(m = marks) {
    setBusy(true);
    const rows = students.map((s) => ({ centre_id: member.centre.id, group_id: gid, student_id: s.id, day, present: m[s.id] !== false }));
    const { error } = await supabase.from("attendance").upsert(rows, { onConflict: "group_id,student_id,day" });
    setBusy(false);
    toast(error ? error.message : t.saved);
  }

  if (error) return <ErrorBox msg={error} />;
  if (loading && !core) return <Loading />;
  if (!core.groups.length) return <><PageHead icon="attendance" title={t.attendance} /><div className="card"><Empty art="board" title={t.noGroups} hint={t.emptyGroupsHint} /></div></>;
  const g = core.G[gid];
  const present = students.filter((s) => marks[s.id] !== false).length;

  return (
    <>
      <PageHead icon="attendance" title={t.attendance}>
        {!!students.length && <button onClick={() => setScanning(true)}><Icon name="scan" size={18} />{t.scanCards}</button>}
      </PageHead>
      <div className="tools">
        <select aria-label={t.chooseGroup} value={gid} onChange={(e) => setGid(e.target.value)}>
          {core.groups.map((x) => <option key={x.id} value={x.id}>{x.subject} — {(x.days || []).map((d) => t.days[d]).join("/")} {x.start_time ? x.start_time.slice(0, 5) : ""}</option>)}
        </select>
        <input type="date" aria-label={t.date} value={day} max={isoDate()} onChange={(e) => setDay(e.target.value)} />
      </div>
      <div className="card">
        {g && (
          <div className="gh" style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 6 }}>
            <span className="subj"><Icon name={subjectIcon(g.subject)} /></span>
            <span className="grow"><b>{g.subject}</b><br /><span className="lbl meta"><Icon name="teachers" size={14} />{core.T[g.teacher_id]?.name || t.noTeacher}</span></span>
            <span className="tag paid" style={{ fontSize: 14 }}><Icon name="check" />{present}/{students.length} {t.present.toLowerCase()}</span>
          </div>
        )}
        {!students.length && <Empty compact art="notebook" title={t.noStudents} hint={t.emptyStudentsHint} />}
        {students.map((s) => {
          const p = marks[s.id] !== false;
          return (
            <div className="row" key={s.id}>
              <span className="who"><Avatar name={s.name} size={34} /><span>{s.name}</span></span>
              <button className={`tog ${p ? "p" : "a"}`} aria-pressed={p} onClick={() => setMarks((m) => ({ ...m, [s.id]: !p }))}><Icon name={p ? "check" : "x"} size={18} />{p ? t.present : t.absent}</button>
            </div>
          );
        })}
        {!!students.length && <div className="btns"><button className="pri" disabled={busy} onClick={() => save()}><Icon name="check" size={18} />{t.saveAttendance}</button></div>}
      </div>
      {scanning && (
        <ScanModal students={students} others={core.students}
          onScan={(id) => setMarks((m) => ({ ...m, [id]: true }))}
          onFinish={(seen) => {
            // Scanned students are present, everyone else in the group is absent; then it is saved.
            const m = Object.fromEntries(students.map((s) => [s.id, seen.has(s.id)]));
            setMarks(m); setScanning(false); save(m);
          }}
          onClose={() => setScanning(false)} />
      )}
    </>
  );
}
