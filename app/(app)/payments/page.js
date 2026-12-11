"use client";
import { useState } from "react";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import { useLoad } from "@/lib/useLoad";
import { loadCore } from "@/lib/data";
import { currentMonth, fmt } from "@/lib/utils";
import { loadOwed, payable } from "@/lib/balance";
import { logReminder, reminderLink } from "@/components/Reminders";
import Icon from "@/components/Icon";
import { Avatar, Empty, ErrorBox, Loading, MonthSwitch, PageHead } from "@/components/ui";
import { CollectModal, ReceiptModal } from "@/components/PaymentModals";

export default function Payments() {
  const { member } = useApp();
  const { t, lang } = useI18n();
  const [month, setMonth] = useState(currentMonth());
  const [gf, setGf] = useState("all");
  const [data, reload, loading, error] = useLoad(async () => {
    const [core, owed] = await Promise.all([loadCore(member.centre.id, month), loadOwed(member.centre.id)]);
    return { ...core, owed };
  }, [member.centre.id, month]);
  const [collect, setCollect] = useState(null);
  const [receipt, setReceipt] = useState(null);

  if (error) return <ErrorBox msg={error} />;
  if (loading && !data) return <Loading />;
  const lines = data.lines.filter((l) => gf === "all" || l.g.id === gf).sort((a, b) => (!!a.p - !!b.p) || a.s.name.localeCompare(b.s.name));
  const methodName = { cash: t.cash, chargily: "Chargily", baridimob: t.baridimob };
  const paidN = lines.filter((l) => l.p).length;
  const { owed, G } = data;
  // Months owed before the one shown, for this student in this group.
  const lateOf = (l) => (owed.byLine[l.key]?.months || []).filter((m) => m.month < month);
  // Months that can be collected for this line: the month shown first if unpaid, then the late ones.
  const optsOf = (l) => {
    const all = payable(owed.byLine[l.key], G);
    let here = all.filter((o) => o.month === month);
    if (!l.p && !here.length) here = [{ g: l.g, month }]; // a future month can be paid ahead
    const rest = all.filter((o) => o.month !== month);
    return [...here, ...rest];
  };

  return (
    <>
      <PageHead icon="payments" title={t.payments} sub={lines.length ? `${paidN}/${lines.length} ${t.paid.toLowerCase()}` : null} />
      <div className="tools">
        <MonthSwitch month={month} setMonth={setMonth} />
        <select value={gf} onChange={(e) => setGf(e.target.value)} aria-label={t.group}>
          <option value="all">{t.allGroups}</option>
          {data.groups.map((g) => <option key={g.id} value={g.id}>{g.subject}</option>)}
        </select>
      </div>
      <div className="card">
        {!lines.length && (data.groups.length
          ? <Empty art="notebook" title={t.noStudents} hint={t.emptyStudentsHint} />
          : <Empty art="board" title={t.noGroups} hint={t.emptyGroupsHint} />)}
        {!!lines.length && (
          <table className="stack">
            <thead><tr><th>{t.student}</th><th className="num">{t.amount}</th><th>{t.group}</th><th>{t.status}</th><th></th></tr></thead>
            <tbody>
              {lines.map((l) => (
                <tr key={l.key}>
                  <td><span className="who"><Avatar name={l.s.name} size={34} /><b>{l.s.name}</b></span></td>
                  <td className="num"><b>{fmt(l.p ? l.p.amount : l.g.fee)}</b> {t.da}</td>
                  <td className="lbl">{l.g.subject}</td>
                  <td><span className={`tag ${l.p ? "paid" : "due"}`}><Icon name={l.p ? "check" : "clock"} />{l.p ? `${t.paid} · ${methodName[l.p.method]}` : t.due}</span>
                    {!!lateOf(l).length && <span className="tag due"><Icon name="alert" />{t.late(lateOf(l).length)}</span>}</td>
                  <td className="wide">
                    <div className="acts">
                      {l.p && <button className="small" onClick={() => setReceipt(l)}><Icon name="receipt" size={16} />{t.receipt}</button>}
                      {!!optsOf(l).length && <button className={`small ${l.p ? "" : "pri"}`} onClick={() => setCollect({ line: l, opts: optsOf(l) })}><Icon name="cash" size={16} />{l.p ? t.collectLate : t.collect}</button>}
                      {(!l.p || !!lateOf(l).length) && l.s.parent_phone && owed.byStudent[l.s.id] && (
                        <a className="wa small" target="_blank" rel="noopener noreferrer" onClick={() => logReminder(member, l.s, owed.byStudent[l.s.id].total)}
                          href={reminderLink({ s: l.s, entry: owed.byStudent[l.s.id], G, t, lang, centre: member.centre.name })}><Icon name="chat" size={16} />WhatsApp</a>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {collect && <CollectModal line={collect.line} month={month} options={collect.opts} onClose={() => setCollect(null)} onDone={(l) => { setCollect(null); setReceipt(l); reload(); }} />}
      {receipt && <ReceiptModal line={receipt} onClose={() => setReceipt(null)} onCancelled={() => { setReceipt(null); reload(); }} />}
    </>
  );
}
