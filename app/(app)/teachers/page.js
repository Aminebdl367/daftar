"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import { useLoad, must } from "@/lib/useLoad";
import { loadCore } from "@/lib/data";
import { currentMonth, fmt, monthLabel, monthRange, shiftMonth } from "@/lib/utils";
import Modal from "@/components/Modal";

export default function Teachers() {
  const { member } = useApp();
  const { t, lang } = useI18n();
  const [month, setMonth] = useState(currentMonth());
  const [data, reload, loading, error] = useLoad(async () => {
    const core = await loadCore(member.centre.id, month);
    const [from, to] = monthRange(month);
    const att = await supabase.from("attendance").select("group_id, day").eq("centre_id", member.centre.id).gte("day", from).lte("day", to).then(must);
    return { ...core, sessionKeys: [...new Set(att.map((a) => `${a.group_id}|${a.day}`))] };
  }, [member.centre.id, month]);
  const [editing, setEditing] = useState(null);

  if (error) return <p className="err">{error}</p>;
  if (loading && !data) return <p className="lbl">{t.loading}</p>;
  const rows = data.teachers.filter((x) => x.active).map((x) => {
    const gs = data.groups.filter((g) => g.teacher_id === x.id);
    const ids = new Set(gs.map((g) => g.id));
    const ses = data.sessionKeys.filter((k) => ids.has(k.split("|")[0])).length;
    const col = data.payments.filter((p) => ids.has(p.group_id)).reduce((a, p) => a + p.amount, 0);
    const due = x.pay_mode === "pct" ? (col * Number(x.rate)) / 100 : ses * Number(x.rate);
    return { x, gs, ses, due };
  });

  return (
    <>
      <h1>{t.teachers}</h1>
      <div className="tools">
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button aria-label="‹" onClick={() => setMonth(shiftMonth(month, -1))}>‹</button>
          <b style={{ flex: 1, textAlign: "center" }}>{monthLabel(month, lang)}</b>
          <button aria-label="›" onClick={() => setMonth(shiftMonth(month, 1))}>›</button>
        </div>
        <button className="pri" onClick={() => setEditing({ name: "", phone: "", pay_mode: "pct", rate: 50 })}>+ {t.add}</button>
      </div>
      <div className="card">
        {!rows.length && <p className="empty">{t.noTeachers}</p>}
        {!!rows.length && (
          <table className="stack">
            <thead><tr><th>{t.teacher}</th><th>{t.groups}</th><th className="num">{t.sessions}</th><th>{t.payMode}</th><th className="num">{t.toPay}</th><th></th></tr></thead>
            <tbody>
              {rows.map(({ x, gs, ses, due }) => (
                <tr key={x.id}>
                  <td><b>{x.name}</b>{x.phone && <><br /><span className="lbl" dir="ltr">{x.phone}</span></>}</td>
                  <td>{gs.map((g) => <span key={g.id} className="tag">{g.subject}</span>)}</td>
                  <td className="num">{ses}</td>
                  <td>{x.pay_mode === "pct" ? `${x.rate} ${t.pct}` : `${fmt(x.rate)} ${t.perSession}`}</td>
                  <td className="num"><b>{fmt(due)} {t.da}</b></td>
                  <td><button className="small" onClick={() => setEditing(x)}>{t.edit}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {editing && <TeacherForm init={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}

function TeacherForm({ init, onClose, onSaved }) {
  const { t } = useI18n();
  const { member, toast } = useApp();
  const [f, setF] = useState(init);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  async function save(e) {
    e.preventDefault();
    if (!f.name.trim()) { setErr(t.required); return; }
    setBusy(true);
    const row = { centre_id: member.centre.id, name: f.name.trim(), phone: f.phone?.trim() || null, pay_mode: f.pay_mode, rate: Number(f.rate) || 0 };
    const { error } = f.id ? await supabase.from("teachers").update(row).eq("id", f.id) : await supabase.from("teachers").insert(row);
    setBusy(false);
    if (error) { setErr(error.message); return; }
    toast(t.saved); onSaved();
  }
  async function remove() {
    if (!window.confirm(t.confirmDelete)) return;
    const { error } = await supabase.from("teachers").update({ active: false }).eq("id", f.id);
    if (error) { setErr(error.message); return; }
    onSaved();
  }

  return (
    <Modal title={f.id ? t.edit : t.add} onClose={onClose}>
      <form onSubmit={save}>
        <label className="f" htmlFor="tn">{t.name}</label>
        <input id="tn" required value={f.name} onChange={(e) => set("name", e.target.value)} autoFocus />
        <label className="f" htmlFor="tp">{t.phone}</label>
        <input id="tp" dir="ltr" inputMode="tel" value={f.phone || ""} onChange={(e) => set("phone", e.target.value)} />
        <label className="f" htmlFor="tm">{t.payMode}</label>
        <select id="tm" value={f.pay_mode} onChange={(e) => set("pay_mode", e.target.value)}>
          <option value="pct">{t.pct}</option><option value="session">{t.perSession}</option>
        </select>
        <label className="f" htmlFor="tr">{t.rate} ({f.pay_mode === "pct" ? "%" : t.da})</label>
        <input id="tr" inputMode="decimal" value={f.rate} onChange={(e) => set("rate", e.target.value.replace(/[^\d.]/g, ""))} />
        {err && <p className="err">{err}</p>}
        <div className="btns"><button className="pri" disabled={busy}>{t.save}</button><button type="button" onClick={onClose}>{t.cancel}</button></div>
        {f.id && <div className="btns"><button type="button" className="danger" onClick={remove}>{t.delete}</button></div>}
      </form>
    </Modal>
  );
}
