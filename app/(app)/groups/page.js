"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import { useLoad } from "@/lib/useLoad";
import { loadCore } from "@/lib/data";
import { currentMonth, fmt } from "@/lib/utils";
import Modal from "@/components/Modal";

export default function Groups() {
  const { member } = useApp();
  const { t } = useI18n();
  const month = currentMonth();
  const [data, reload, loading, error] = useLoad(() => loadCore(member.centre.id, month, { withPayments: false }), [member.centre.id]);
  const [editing, setEditing] = useState(null);

  if (error) return <p className="err">{error}</p>;
  if (loading && !data) return <p className="lbl">{t.loading}</p>;
  const { groups, teachers, enrollments, T } = data;

  return (
    <>
      <h1>{t.groups}</h1>
      <div className="tools"><button className="pri" onClick={() => setEditing({ subject: "", level: 2, teacher_id: "", days: [], start_time: "", room: "", fee: 2000, capacity: 15 })}>+ {t.add}</button></div>
      {!groups.length && <p className="empty">{t.noGroups}</p>}
      <div className="grid">
        {groups.map((g) => {
          const n = enrollments.filter((e) => e.group_id === g.id).length;
          return (
            <div className="card" key={g.id}>
              <h3>{g.subject}</h3>
              <div className="lbl">{t.levels[g.level]} · {T[g.teacher_id]?.name || t.noTeacher}{g.room ? ` · ${g.room}` : ""}</div>
              <div style={{ margin: "8px 0" }}>{(g.days || []).map((d) => <span key={d} className="tag">{t.days[d]} {g.start_time}</span>)}</div>
              <div className="row"><span className="grow"><b>{fmt(g.fee)}</b> {t.perMonth}</span><span className="num">{n}/{g.capacity} {t.places}</span></div>
              <div className="bar" style={{ background: "var(--line)" }}><i style={{ width: `${Math.min(100, (n / g.capacity) * 100)}%`, background: "var(--blue2)" }} /></div>
              <button className="small" onClick={() => setEditing({ ...g, teacher_id: g.teacher_id || "" })}>{t.edit}</button>
            </div>
          );
        })}
      </div>
      {editing && <GroupForm init={editing} teachers={teachers} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}

function GroupForm({ init, teachers, onClose, onSaved }) {
  const { t } = useI18n();
  const { member, toast } = useApp();
  const [f, setF] = useState(init);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const toggleDay = (d) => set("days", f.days.includes(d) ? f.days.filter((x) => x !== d) : [...f.days, d].sort());

  async function save(e) {
    e.preventDefault();
    if (!f.subject.trim()) { setErr(t.required); return; }
    setBusy(true); setErr("");
    const row = {
      centre_id: member.centre.id, subject: f.subject.trim(), level: Number(f.level), teacher_id: f.teacher_id || null,
      days: f.days, start_time: f.start_time || null, room: f.room?.trim() || null,
      fee: Number(f.fee) || 0, capacity: Math.max(1, Number(f.capacity) || 1),
    };
    const { error } = f.id ? await supabase.from("groups").update(row).eq("id", f.id) : await supabase.from("groups").insert(row);
    setBusy(false);
    if (error) { setErr(error.message); return; }
    toast(t.saved); onSaved();
  }

  async function remove() {
    if (!window.confirm(t.confirmDelete)) return;
    const { error } = await supabase.from("groups").update({ active: false }).eq("id", f.id);
    if (error) { setErr(error.message); return; }
    onSaved();
  }

  return (
    <Modal title={f.id ? t.edit : t.add} onClose={onClose}>
      <form onSubmit={save}>
        <label className="f" htmlFor="gs">{t.subject}</label>
        <input id="gs" required value={f.subject} onChange={(e) => set("subject", e.target.value)} placeholder="Maths 3AS (Bac)" autoFocus />
        <label className="f" htmlFor="gl">{t.level}</label>
        <select id="gl" value={f.level} onChange={(e) => set("level", e.target.value)}>{t.levels.map((l, i) => <option key={i} value={i}>{l}</option>)}</select>
        <label className="f" htmlFor="gt">{t.teacher}</label>
        <select id="gt" value={f.teacher_id} onChange={(e) => set("teacher_id", e.target.value)}>
          <option value="">{t.noTeacher}</option>
          {teachers.filter((x) => x.active).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        <label className="f">{t.schedule}</label>
        <div className="chk">{t.days.map((d, i) => <label key={i}><input type="checkbox" checked={f.days.includes(i)} onChange={() => toggleDay(i)} />{d}</label>)}</div>
        <div className="tools" style={{ marginTop: 4 }}>
          <div><label className="f" htmlFor="gh">{t.time}</label><input id="gh" type="time" value={f.start_time || ""} onChange={(e) => set("start_time", e.target.value)} /></div>
          <div><label className="f" htmlFor="gr">{t.room}</label><input id="gr" value={f.room || ""} onChange={(e) => set("room", e.target.value)} /></div>
        </div>
        <div className="tools">
          <div><label className="f" htmlFor="gf">{t.fee}</label><input id="gf" inputMode="numeric" value={f.fee} onChange={(e) => set("fee", e.target.value.replace(/\D/g, ""))} /></div>
          <div><label className="f" htmlFor="gc">{t.capacity}</label><input id="gc" inputMode="numeric" value={f.capacity} onChange={(e) => set("capacity", e.target.value.replace(/\D/g, ""))} /></div>
        </div>
        {err && <p className="err">{err}</p>}
        <div className="btns"><button className="pri" disabled={busy}>{t.save}</button><button type="button" onClick={onClose}>{t.cancel}</button></div>
        {f.id && <div className="btns"><button type="button" className="danger" onClick={remove}>{t.delete}</button></div>}
      </form>
    </Modal>
  );
}
