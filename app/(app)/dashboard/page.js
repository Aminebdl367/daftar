"use client";
import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import { useLoad, must } from "@/lib/useLoad";
import { loadCore } from "@/lib/data";
import { currentMonth, fmt, monthLabel, waLink, monthRange } from "@/lib/utils";
import { CollectModal, ReceiptModal } from "@/components/PaymentModals";

export default function Dashboard() {
  const { member } = useApp();
  return member.role === "teacher" ? <TeacherHome /> : <StaffHome />;
}

function TodayList({ groups, T }) {
  const { t } = useI18n();
  const dow = new Date().getDay();
  const today = groups.filter((g) => (g.days || []).includes(dow)).sort((a, b) => (a.start_time || "").localeCompare(b.start_time || ""));
  if (!today.length) return <p className="empty">{t.noSessionToday}</p>;
  return today.map((g) => (
    <div className="row" key={g.id}>
      <span className="num" style={{ fontWeight: 700, minWidth: 52 }}>{g.start_time || "—"}</span>
      <span className="grow">{g.subject}<br /><span className="lbl">{T[g.teacher_id]?.name || t.noTeacher}{g.room ? ` · ${g.room}` : ""}</span></span>
      <Link href={`/attendance?g=${g.id}`}><button className="small">{t.markAttendance}</button></Link>
    </div>
  ));
}

function StaffHome() {
  const { member } = useApp();
  const { t, lang } = useI18n();
  const month = currentMonth();
  const [data, reload, loading, error] = useLoad(() => loadCore(member.centre.id, month), [member.centre.id, month]);
  const [collect, setCollect] = useState(null);
  const [receipt, setReceipt] = useState(null);

  if (error) return <p className="err">{error}</p>;
  if (loading && !data) return <p className="lbl">{t.loading}</p>;
  const { lines, groups, students, T } = data;
  const exp = lines.reduce((a, l) => a + l.g.fee, 0);
  const col = data.payments.reduce((a, p) => a + p.amount, 0);
  const unpaid = lines.filter((l) => !l.p);
  const pct = exp ? Math.min(100, Math.round((col / exp) * 100)) : 0;
  const isOwner = member.role === "owner";

  return (
    <>
      <h1>{monthLabel(month, lang)}</h1>
      <div className="grid">
        {isOwner && (
          <div className="card money">
            <div className="lbl" style={{ color: "#dfe6ff" }}>{t.collected}</div>
            <div className="big">{fmt(col)} {t.da}</div>
            <div className="bar"><i style={{ width: `${pct}%` }} /></div>
            <div>{pct}% · {fmt(exp)} {t.da} {t.expected}</div>
          </div>
        )}
        {isOwner && (
          <div className="card"><div className="lbl">{t.unpaid}</div><div className="kpi" style={{ color: "var(--bad)" }}>{fmt(Math.max(0, exp - col))} {t.da}</div><div className="lbl">{unpaid.length}</div></div>
        )}
        <div className="card"><div className="lbl">{t.students}</div><div className="kpi">{students.length}</div><div className="lbl">{groups.length} {t.groups.toLowerCase()}</div></div>
        <div className="card"><h3>{t.today}</h3><TodayList groups={groups} T={T} /></div>
        <div className="card" style={{ gridColumn: "1/-1" }}>
          <h3>{t.unpaidList} ({unpaid.length})</h3>
          {!lines.length && <p className="empty">{groups.length ? t.noStudents : t.noGroups}</p>}
          {!!lines.length && !unpaid.length && <p className="empty">{t.allPaid}</p>}
          {unpaid.slice(0, 30).map((l) => (
            <div className="row" key={l.key}>
              <span className="grow"><b>{l.s.name}</b><br /><span className="lbl">{l.g.subject} · {fmt(l.g.fee)} {t.da}</span></span>
              {l.s.parent_phone && <a className="wa" target="_blank" rel="noopener noreferrer" href={waLink(l.s.parent_phone, t.msg(l.s.name, l.g.subject, monthLabel(month, lang), member.centre.name))}>{t.remind}</a>}
              <button onClick={() => setCollect(l)}>{t.collect}</button>
            </div>
          ))}
        </div>
      </div>
      {collect && <CollectModal line={collect} month={month} onClose={() => setCollect(null)} onDone={(l) => { setCollect(null); setReceipt(l); reload(); }} />}
      {receipt && <ReceiptModal line={receipt} onClose={() => setReceipt(null)} onCancelled={() => { setReceipt(null); reload(); }} />}
    </>
  );
}

function TeacherHome() {
  const { member } = useApp();
  const { t, lang } = useI18n();
  const month = currentMonth();
  const [data, , loading, error] = useLoad(async () => {
    const core = await loadCore(member.centre.id, month, { withPayments: false });
    const [from, to] = monthRange(month);
    const att = await supabase.from("attendance").select("group_id, day").eq("centre_id", member.centre.id).gte("day", from).lte("day", to).then(must);
    const sessions = new Set(att.map((a) => `${a.group_id}|${a.day}`)).size;
    return { ...core, sessions };
  }, [member.centre.id, month]);

  if (error) return <p className="err">{error}</p>;
  if (loading && !data) return <p className="lbl">{t.loading}</p>;
  return (
    <>
      <h1>{t.teacherHome}</h1>
      <div className="grid">
        <div className="card" style={{ gridColumn: "1/-1" }}><TodayList groups={data.groups} T={data.T} /></div>
        <div className="card"><div className="lbl">{t.thisMonthSessions} · {monthLabel(month, lang)}</div><div className="kpi">{data.sessions}</div></div>
        <div className="card"><div className="lbl">{t.groups}</div>
          {data.groups.map((g) => <div key={g.id} className="row"><span className="grow">{g.subject}</span><span className="lbl">{(g.days || []).map((d) => t.days[d]).join(" / ")} {g.start_time}</span></div>)}
          {!data.groups.length && <p className="empty">{t.noGroups}</p>}
        </div>
      </div>
    </>
  );
}
