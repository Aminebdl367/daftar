"use client";
import { useState } from "react";
import Modal from "./Modal";
import { supabase } from "@/lib/supabase";
import { useI18n } from "@/lib/i18n";
import { useApp } from "@/lib/app";
import { fmt, monthLabel, isoDate } from "@/lib/utils";
import Icon from "./Icon";

// Records a payment. `options` lists the months this student can pay, as { g, month } (oldest first);
// the one picked first is `initial` (index), so a late month can be collected from the same window.
export function CollectModal({ line, month, options, initial = 0, onClose, onDone }) {
  const { t, lang } = useI18n();
  const { member, toast } = useApp();
  const opts = options && options.length ? options : [{ g: line.g, month }];
  const [pick, setPick] = useState(Math.min(initial, opts.length - 1));
  const cur = opts[pick];
  const [amount, setAmount] = useState(cur.g.fee);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  function choose(i) { setPick(i); setAmount(opts[i].g.fee); }

  async function pay(method) {
    setBusy(true); setErr("");
    const { data, error } = await supabase.from("payments").insert({
      centre_id: member.centre.id, student_id: line.s.id, group_id: cur.g.id,
      month: cur.month, amount: Number(amount) || 0, method, paid_on: isoDate(),
    }).select().single();
    setBusy(false);
    if (error) { setErr(error.message); return; }
    toast(t.saved);
    onDone({ ...line, g: cur.g, p: data });
  }

  return (
    <Modal title={`${t.collect} · ${line.s.name}`} onClose={onClose}>
      {opts.length > 1 ? (
        <>
          <label className="f" htmlFor="cm">{t.whichMonth}</label>
          <select id="cm" value={pick} onChange={(e) => choose(Number(e.target.value))}>
            {opts.map((o, i) => <option key={`${o.g.id}|${o.month}`} value={i}>{o.g.subject} · {monthLabel(o.month, lang)} · {fmt(o.g.fee)} {t.da}</option>)}
          </select>
        </>
      ) : (
        <p className="lbl" style={{ marginTop: 0 }}>{cur.g.subject} · {monthLabel(cur.month, lang)}</p>
      )}
      <label className="f" htmlFor="amt">{t.amount} ({t.da})</label>
      <input id="amt" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} />
      {err && <p className="err errbox"><Icon name="alert" size={18} /><span>{err}</span></p>}
      <div className="paygrid">
        <button className="pri" disabled={busy} onClick={() => pay("cash")}><Icon name="cash" />{t.cash}</button>
        <button className="pri" disabled={busy} onClick={() => pay("chargily")}><Icon name="card" />{t.chargily}</button>
        <button className="pri" disabled={busy} onClick={() => pay("baridimob")}><Icon name="mobile" />{t.baridimob}</button>
      </div>
      <div className="btns"><button onClick={onClose}>{t.cancel}</button></div>
    </Modal>
  );
}

export function ReceiptModal({ line, onClose, onCancelled }) {
  const { t, lang } = useI18n();
  const { member, toast } = useApp();
  const p = line.p;
  const methodName = { cash: t.cash, chargily: t.chargily, baridimob: t.baridimob }[p.method];
  const text = [
    t.receiptTitle,
    `${member.centre.name}${member.centre.city ? " · " + member.centre.city : ""}`,
    "",
    `${t.student}: ${line.s.name}`,
    `${t.group}: ${line.g.subject}`,
    `${t.month}: ${monthLabel(p.month, lang)}`,
    `${t.amount}: ${fmt(p.amount)} ${t.da}`,
    `${t.method}: ${methodName}`,
    `${t.date}: ${p.paid_on}`,
    `${t.receiptNo} ${p.receipt_no}`,
  ].join("\n");

  async function cancelPayment() {
    if (!window.confirm(t.confirmDelete)) return;
    const { error } = await supabase.from("payments").delete().eq("id", p.id);
    if (error) { toast(error.message); return; }
    onCancelled({ ...line, p: null });
  }

  return (
    <Modal title={t.receipt} onClose={onClose}>
      <div className="tag paid" style={{ fontSize: 14 }}><Icon name="check" />{t.paid} · {fmt(p.amount)} {t.da}</div>
      <pre className="rc">{text}</pre>
      <div className="btns no-print">
        <button className="pri" onClick={() => navigator.clipboard?.writeText(text).then(() => toast(t.copied)).catch(() => {})}><Icon name="copy" size={18} />{t.copy}</button>
        <button onClick={() => window.print()}><Icon name="print" size={18} />{t.print}</button>
        <button onClick={onClose}>{t.close}</button>
      </div>
      {member.role === "owner" && (
        <div className="btns no-print"><button className="danger" onClick={cancelPayment}><Icon name="trash" size={18} />{t.cancelPayment}</button></div>
      )}
    </Modal>
  );
}
