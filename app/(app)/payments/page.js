"use client";
import { useState } from "react";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import { useLoad } from "@/lib/useLoad";
import { loadCore } from "@/lib/data";
import { currentMonth, fmt, monthLabel, shiftMonth, waLink } from "@/lib/utils";
import { CollectModal, ReceiptModal } from "@/components/PaymentModals";

export default function Payments() {
  const { member } = useApp();
  const { t, lang } = useI18n();
  const [month, setMonth] = useState(currentMonth());
  const [gf, setGf] = useState("all");
  const [data, reload, loading, error] = useLoad(() => loadCore(member.centre.id, month), [member.centre.id, month]);
  const [collect, setCollect] = useState(null);
  const [receipt, setReceipt] = useState(null);

  if (error) return <p className="err">{error}</p>;
  if (loading && !data) return <p className="lbl">{t.loading}</p>;
  const lines = data.lines.filter((l) => gf === "all" || l.g.id === gf).sort((a, b) => (!!a.p - !!b.p) || a.s.name.localeCompare(b.s.name));
  const methodName = { cash: t.cash, chargily: "Chargily", baridimob: t.baridimob };

  return (
    <>
      <h1>{t.payments}</h1>
      <div className="tools">
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button aria-label="‹" onClick={() => setMonth(shiftMonth(month, -1))}>‹</button>
          <b style={{ flex: 1, textAlign: "center" }}>{monthLabel(month, lang)}</b>
          <button aria-label="›" onClick={() => setMonth(shiftMonth(month, 1))}>›</button>
        </div>
        <select value={gf} onChange={(e) => setGf(e.target.value)} aria-label={t.group}>
          <option value="all">{t.allGroups}</option>
          {data.groups.map((g) => <option key={g.id} value={g.id}>{g.subject}</option>)}
        </select>
      </div>
      <div className="card">
        {!lines.length && <p className="empty">{data.groups.length ? t.noStudents : t.noGroups}</p>}
        {!!lines.length && (
          <table className="stack">
            <thead><tr><th>{t.student}</th><th>{t.group}</th><th className="num">{t.amount}</th><th>{t.status}</th><th></th></tr></thead>
            <tbody>
              {lines.map((l) => (
                <tr key={l.key}>
                  <td><b>{l.s.name}</b></td>
                  <td>{l.g.subject}</td>
                  <td className="num">{fmt(l.p ? l.p.amount : l.g.fee)} {t.da}</td>
                  <td><span className={`tag ${l.p ? "paid" : "due"}`}>{l.p ? `${t.paid} · ${methodName[l.p.method]}` : t.due}</span></td>
                  <td style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {l.p ? <button className="small" onClick={() => setReceipt(l)}>{t.receipt}</button> : <>
                      <button className="small pri" onClick={() => setCollect(l)}>{t.collect}</button>
                      {l.s.parent_phone && <a className="wa" style={{ minHeight: 34, fontSize: 14 }} target="_blank" rel="noopener noreferrer" href={waLink(l.s.parent_phone, t.msg(l.s.name, l.g.subject, monthLabel(month, lang), member.centre.name))}>WhatsApp</a>}
                    </>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {collect && <CollectModal line={collect} month={month} onClose={() => setCollect(null)} onDone={(l) => { setCollect(null); setReceipt(l); reload(); }} />}
      {receipt && <ReceiptModal line={receipt} onClose={() => setReceipt(null)} onCancelled={() => { setReceipt(null); reload(); }} />}
    </>
  );
}
