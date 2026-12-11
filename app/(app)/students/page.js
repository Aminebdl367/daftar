"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import { useLoad } from "@/lib/useLoad";
import { loadCore } from "@/lib/data";
import { currentMonth } from "@/lib/utils";
import Modal from "@/components/Modal";

export default function Students() {
  const { member } = useApp();
  const { t } = useI18n();
  const month = currentMonth();
  const [data, reload, loading, error] = useLoad(() => loadCore(member.centre.id, month), [member.centre.id, month]);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null);

  if (error) return <p className="err">{error}</p>;
  if (loading && !data) return <p className="lbl">{t.loading}</p>;
  const { students, groups, enrollments, lines, G } = data;
  const list = students.filter((s) => s.name.toLowerCase().includes(q.toLowerCase()) || (s.parent_phone || "").includes(q));
  const paidKey = Object.fromEntries(lines.map((l) => [l.key, !!l.p]));

  return (
    <>
      <h1>{t.students} ({students.length})</h1>
      <div className="tools">
        <input type="search" placeholder={t.search} value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="pri" onClick={() => setEditing({ name: "", level: 2, parent_phone: "", groupIds: [] })}>+ {t.add}</button>
      </div>
      <div className="card">
        {!list.length && <p className="empty">{t.noStudents}</p>}
        {list.map((s) => {
          const gs = enrollments.filter((e) => e.student_id === s.id && G[e.group_id]);
          return (
            <div className="row" key={s.id}>
              <span className="grow"><b>{s.name}</b><br /><span className="lbl">{t.levels[s.level]}{s.parent_phone ? <> · <span dir="ltr">{s.parent_phone}</span></> : null}</span></span>
              <span className="grow">{gs.map((e) => {
                const ok = paidKey[`${s.id}|${e.group_id}`];
                return <span key={e.id} className={`tag ${ok ? "paid" : "due"}`}>{G[e.group_id].subject} · {ok ? t.paid : t.due}</span>;
              })}</span>
              <button className="small" onClick={() => setEditing({ ...s, groupIds: gs.map((e) => e.group_id) })}>{t.edit}</button>
            </div>
          );
        })}
      </div>
      {editing && <StudentForm init={editing} groups={groups} enrollments={enrollments} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}

function StudentForm({ init, groups, enrollments, onClose, onSaved }) {
  const { t } = useI18n();
  const { member, toast } = useApp();
  const [f, setF] = useState(init);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const toggle = (id) => set("groupIds", f.groupIds.includes(id) ? f.groupIds.filter((x) => x !== id) : [...f.groupIds, id]);
  const sorted = [...groups].sort((a, b) => (a.level === Number(f.level) ? -1 : 0) - (b.level === Number(f.level) ? -1 : 0));

  async function save(e) {
    e.preventDefault();
    if (!f.name.trim()) { setErr(t.required); return; }
    setBusy(true); setErr("");
    const row = { centre_id: member.centre.id, name: f.name.trim(), level: Number(f.level), parent_phone: f.parent_phone?.trim() || null };
    let id = f.id;
    if (id) {
      const { error } = await supabase.from("students").update(row).eq("id", id);
      if (error) { setErr(error.message); setBusy(false); return; }
    } else {
      const { data, error } = await supabase.from("students").insert(row).select().single();
      if (error) { setErr(error.message); setBusy(false); return; }
      id = data.id;
    }
    const current = enrollments.filter((x) => x.student_id === id).map((x) => x.group_id);
    const add = f.groupIds.filter((g) => !current.includes(g));
    const remove = current.filter((g) => !f.groupIds.includes(g));
    if (add.length) {
      const { error } = await supabase.from("enrollments").insert(add.map((g) => ({ centre_id: member.centre.id, student_id: id, group_id: g })));
      if (error) { setErr(error.message); setBusy(false); return; }
    }
    if (remove.length) {
      const { error } = await supabase.from("enrollments").delete().eq("student_id", id).in("group_id", remove);
      if (error) { setErr(error.message); setBusy(false); return; }
    }
    toast(t.saved);
    onSaved();
  }

  async function remove() {
    if (!window.confirm(t.confirmDelete)) return;
    const { error } = await supabase.from("students").update({ active: false }).eq("id", f.id);
    if (error) { setErr(error.message); return; }
    onSaved();
  }

  return (
    <Modal title={f.id ? t.edit : t.add} onClose={onClose}>
      <form onSubmit={save}>
        <label className="f" htmlFor="sn">{t.name}</label>
        <input id="sn" required value={f.name} onChange={(e) => set("name", e.target.value)} autoFocus />
        <label className="f" htmlFor="sl">{t.level}</label>
        <select id="sl" value={f.level} onChange={(e) => set("level", e.target.value)}>
          {t.levels.map((l, i) => <option key={i} value={i}>{l}</option>)}
        </select>
        <label className="f" htmlFor="sp">{t.parentPhone}</label>
        <input id="sp" dir="ltr" inputMode="tel" placeholder="0550 12 34 56" value={f.parent_phone || ""} onChange={(e) => set("parent_phone", e.target.value)} />
        <label className="f">{t.groups}</label>
        {!groups.length && <p className="lbl">{t.noGroups}</p>}
        <div className="chk">
          {sorted.map((g) => (
            <label key={g.id} style={{ opacity: g.level === Number(f.level) ? 1 : 0.6 }}>
              <input type="checkbox" checked={f.groupIds.includes(g.id)} onChange={() => toggle(g.id)} />{g.subject}
            </label>
          ))}
        </div>
        {err && <p className="err">{err}</p>}
        <div className="btns"><button className="pri" disabled={busy}>{t.save}</button><button type="button" onClick={onClose}>{t.cancel}</button></div>
        {f.id && <div className="btns"><button type="button" className="danger" onClick={remove}>{t.delete}</button></div>}
      </form>
    </Modal>
  );
}
