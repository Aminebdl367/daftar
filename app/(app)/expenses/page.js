"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import { useLoad, must } from "@/lib/useLoad";
import { loadCore } from "@/lib/data";
import { currentMonth, fmt, isoDate, monthLabel, monthRange, shortDate } from "@/lib/utils";
import Modal from "@/components/Modal";
import Icon from "@/components/Icon";
import { Empty, ErrorBox, Hero, Loading, MonthSwitch, StackBar } from "@/components/ui";

const CATS = ["rent", "salaries", "utilities", "supplies", "other"];
const CAT_ICON = { rent: "door", salaries: "teachers", utilities: "lightbulb", supplies: "book", other: "expenses" };

// Owner only: what the centre spent in a month, against what it collected, and the month's profit.
export default function Expenses() {
  const { member, toast } = useApp();
  const { t, lang } = useI18n();
  const [month, setMonth] = useState(currentMonth());
  const [data, reload, loading, error] = useLoad(async () => {
    const [from, to] = monthRange(month);
    const [core, list, att] = await Promise.all([
      loadCore(member.centre.id, month),
      supabase.from("expenses").select("*").eq("centre_id", member.centre.id).gte("day", from).lte("day", to).order("day", { ascending: false }).then(must),
      supabase.from("attendance").select("group_id, day").eq("centre_id", member.centre.id).gte("day", from).lte("day", to).then(must),
    ]);
    // Teacher pay for the month, worked out the same way as on the Teachers page.
    const sessions = [...new Set(att.map((a) => `${a.group_id}|${a.day}`))];
    const teacherPay = core.teachers.filter((x) => x.active).reduce((sum, x) => {
      const ids = new Set(core.groups.filter((g) => g.teacher_id === x.id).map((g) => g.id));
      const ses = sessions.filter((k) => ids.has(k.split("|")[0])).length;
      const col = core.payments.filter((p) => ids.has(p.group_id)).reduce((a, p) => a + p.amount, 0);
      return sum + (x.pay_mode === "pct" ? (col * Number(x.rate)) / 100 : ses * Number(x.rate));
    }, 0);
    return { list, income: core.payments.reduce((a, p) => a + p.amount, 0), teacherPay };
  }, [member.centre.id, month]);
  const [editing, setEditing] = useState(null);

  if (error) return <ErrorBox msg={error} />;
  if (loading && !data) return <Loading />;
  const spent = data.list.reduce((a, e) => a + e.amount, 0);
  const profit = data.income - spent;
  const salariesIn = data.list.some((e) => e.category === "salaries");
  const [from, to] = monthRange(month);
  const today = isoDate();
  const defDay = today >= from && today <= to ? today : to;
  const add = (init = {}) => setEditing({ category: "rent", amount: "", label: "", day: defDay, ...init });
  const top = Math.max(data.income, spent, 1);
  const byCat = CATS.map((c) => {
    const v = data.list.filter((e) => e.category === c).reduce((a, e) => a + e.amount, 0);
    return { key: c, label: t.cats[c], value: v, text: fmt(v) };
  });

  async function remove(e) {
    if (!window.confirm(t.confirmDelete)) return;
    const { error } = await supabase.from("expenses").delete().eq("id", e.id);
    if (error) { toast(error.message); return; }
    reload();
  }

  return (
    <>
      <Hero art="wallet" title={t.expenses} sub={t.emptyExpensesHint}>
        <button className="pri" onClick={() => add()}><Icon name="plus" size={18} />{t.addExpense}</button>
      </Hero>
      <div className="tools"><MonthSwitch month={month} setMonth={setMonth} /></div>
      <div className="grid">
        <div className={`card full profitcard ${profit >= 0 ? "up" : "down"}`}>
          <div className="pc-head">
            <div>
              <div className="lbl"><Icon name="payments" size={16} />{t.profit} · <span style={{ textTransform: "capitalize" }}>{monthLabel(month, lang)}</span></div>
              <div className="big">{profit > 0 ? "+" : ""}{fmt(profit)} {t.da}</div>
            </div>
            <span className="pc-ico"><Icon name={profit >= 0 ? "check" : "alert"} size={26} /></span>
          </div>
          <div className="cmp">
            <span className="cmp-l"><Icon name="cash" size={16} />{t.income}</span>
            <span className="cmp-bar in"><i style={{ width: `${(data.income / top) * 100}%` }} /></span>
            <b>{fmt(data.income)} {t.da}</b>
            <span className="cmp-l"><Icon name="expenses" size={16} />{t.spent}</span>
            <span className="cmp-bar out"><i style={{ width: `${(spent / top) * 100}%` }} /></span>
            <b>{fmt(spent)} {t.da}</b>
          </div>
        </div>
        {spent > 0 && (
          <div className="card full">
            <h3><Icon name="expenses" size={18} />{t.spent} · {t.category}</h3>
            <StackBar parts={byCat} unit={t.da} />
          </div>
        )}
        {!salariesIn && data.teacherPay > 0 && (
          <div className="card full hint-row">
            <span className="lbl"><Icon name="teachers" size={16} /> {t.teacherPayCalc(fmt(data.teacherPay))}</span>
            <button className="small" onClick={() => add({ category: "salaries", amount: String(Math.round(data.teacherPay)) })}><Icon name="plus" size={16} />{t.addAsExpense}</button>
          </div>
        )}
        <div className="card full">
          {!data.list.length && <Empty compact art="wallet" title={t.noExpenses} hint={t.emptyExpensesHint} action={<button className="pri small" onClick={() => add()}><Icon name="plus" size={16} />{t.addExpense}</button>} />}
          {data.list.map((e) => (
            <div className="row" key={e.id}>
              <span className={`subj cat-${e.category}`}><Icon name={CAT_ICON[e.category]} /></span>
              <span className="grow"><b>{t.cats[e.category]}</b>{e.label ? ` · ${e.label}` : ""}<br /><span className="lbl">{shortDate(e.day, lang)}</span></span>
              <b className="num">{fmt(e.amount)} {t.da}</b>
              <button className="small icobtn" aria-label={t.edit} onClick={() => setEditing({ ...e, amount: String(e.amount) })}><Icon name="edit" size={16} /></button>
              <button className="small icobtn danger" aria-label={t.delete} onClick={() => remove(e)}><Icon name="trash" size={16} /></button>
            </div>
          ))}
        </div>
      </div>
      {editing && <ExpenseForm init={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}

function ExpenseForm({ init, onClose, onSaved }) {
  const { t } = useI18n();
  const { member, toast } = useApp();
  const [f, setF] = useState(init);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  async function save(e) {
    e.preventDefault();
    if (!f.amount) { setErr(t.required); return; }
    setBusy(true); setErr("");
    const row = { centre_id: member.centre.id, category: f.category, amount: Number(f.amount) || 0, day: f.day, label: f.label?.trim() || null };
    const { error } = f.id ? await supabase.from("expenses").update(row).eq("id", f.id) : await supabase.from("expenses").insert(row);
    setBusy(false);
    if (error) { setErr(error.message); return; }
    toast(t.saved); onSaved();
  }

  return (
    <Modal title={f.id ? t.edit : t.addExpense} onClose={onClose}>
      <form onSubmit={save}>
        <label className="f">{t.category}</label>
        <div className="chk">
          {CATS.map((c) => (
            <label key={c}><input type="radio" name="cat" checked={f.category === c} onChange={() => set("category", c)} /><Icon name={CAT_ICON[c]} size={16} />{t.cats[c]}</label>
          ))}
        </div>
        <label className="f" htmlFor="ea">{t.amount} ({t.da})</label>
        <input id="ea" inputMode="numeric" required value={f.amount} onChange={(e) => set("amount", e.target.value.replace(/\D/g, ""))} autoFocus />
        <label className="f" htmlFor="ed">{t.date}</label>
        <input id="ed" type="date" required value={f.day} onChange={(e) => set("day", e.target.value)} />
        <label className="f" htmlFor="el">{t.detail}</label>
        <input id="el" maxLength={200} value={f.label || ""} onChange={(e) => set("label", e.target.value)} />
        {err && <p className="err errbox"><Icon name="alert" size={18} /><span>{err}</span></p>}
        <div className="btns"><button className="pri" disabled={busy}><Icon name="check" size={18} />{t.save}</button><button type="button" onClick={onClose}>{t.cancel}</button></div>
      </form>
    </Modal>
  );
}
