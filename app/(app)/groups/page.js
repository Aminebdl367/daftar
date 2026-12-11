"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import { useLoad } from "@/lib/useLoad";
import { loadCore } from "@/lib/data";
import { currentMonth, fmt } from "@/lib/utils";
import Modal from "@/components/Modal";
import Icon, { subjectIcon } from "@/components/Icon";
import { Empty, ErrorBox, Loading, PageHead } from "@/components/ui";

export default function Groups() {
  const { member } = useApp();
  const { t } = useI18n();
  const month = currentMonth();
  const [data, reload, loading, error] = useLoad(() => loadCore(member.centre.id, month, { withPayments: false }), [member.centre.id]);
  const [editing, setEditing] = useState(null);

  if (error) return <ErrorBox msg={error} />;
  if (loading && !data) return <Loading />;
  const { groups, teachers, enrollments, T } = data;
  const add = () => setEditing({ subject: "", level: 2, teacher_id: "", days: [], start_time: "", room: "", fee: 2000, capacity: 15 });

  return (
    <>
      <PageHead icon="groups" title={t.groups} sub={groups.length ? String(groups.length) : null}>
        <button className="pri" onClick={add}><Icon name="plus" size={18} />{t.addGroup}</button>
      </PageHead>
      {!groups.length && <div className="card"><Empty art="board" title={t.noGroups} hint={t.emptyGroupsHint} action={<button className="pri" onClick={add}><Icon name="plus" size={18} />{t.addGroup}</button>} /></div>}
      <div className="grid">
        {groups.map((g) => {
          const n = enrollments.filter((e) => e.group_id === g.id).length;
          const full = n >= g.capacity;
          return (
            <div className="card gcard" key={g.id}>
              <div className="gh">
                <span className="subj"><Icon name={subjectIcon(g.subject)} /></span>
                <div>
                  <h3>{g.subject}</h3>
                  <div className="lbl">{t.levels[g.level]}</div>
                </div>
              </div>
              <div className="lbl meta"><Icon name="teachers" size={15} />{T[g.teacher_id]?.name || t.noTeacher}{g.room ? <> · <Icon name="door" size={15} />{g.room}</> : null}</div>
              <div className="chips">{(g.days || []).map((d) => <span key={d} className="tag"><Icon name="clock" />{t.days[d]} {g.start_time ? g.start_time.slice(0, 5) : ""}</span>)}</div>
              <div className="row"><span className="grow"><b>{fmt(g.fee)}</b> {t.perMonth}</span><span className="num meta"><Icon name="students" size={15} />{n}/{g.capacity} {t.places}</span></div>
              <div className={`bar plain${full ? " isfull" : ""}`}><i style={{ width: `${Math.min(100, (n / g.capacity) * 100)}%` }} /></div>
              <div className="foot"><button className="small" onClick={() => setEditing({ ...g, teacher_id: g.teacher_id || "" })}><Icon name="edit" size={16} />{t.edit}</button></div>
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
    <Modal title={f.id ? t.edit : t.addGroup} onClose={onClose}>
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
        {err && <p className="err errbox"><Icon name="alert" size={18} /><span>{err}</span></p>}
        <div className="btns"><button className="pri" disabled={busy}><Icon name="check" size={18} />{t.save}</button><button type="button" onClick={onClose}>{t.cancel}</button></div>
        {f.id && <div className="btns"><button type="button" className="danger" onClick={remove}><Icon name="trash" size={18} />{t.delete}</button></div>}
      </form>
    </Modal>
  );
}
