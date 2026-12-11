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
import Icon, { subjectIcon } from "@/components/Icon";
import Illustration from "@/components/Illustration";
import { Avatar, Empty, ErrorBox, Loading } from "@/components/ui";

// Greeting with today's date and a small classroom picture.
function Hello({ title }) {
  const { t, lang } = useI18n();
  const now = new Date();
  const evening = now.getHours() >= 17;
  const date = now.toLocaleDateString(lang === "ar" ? "ar-DZ" : "fr-FR", { weekday: "long", day: "numeric", month: "long" });
  return (
    <div className="hello">
      <div>
        <p className="lbl" style={{ display: "flex", alignItems: "center", gap: 6 }}><Icon name={evening ? "moon" : "sun"} size={16} />{evening ? t.goodEvening : t.goodMorning}</p>
        <h1>{title}</h1>
        <p className="lbl">{date}</p>
      </div>
      <Illustration name="board" height={92} />
    </div>
  );
}

export default function Dashboard() {
  const { member } = useApp();
  return member.role === "teacher" ? <TeacherHome /> : <StaffHome />;
}

function TodayList({ groups, T }) {
  const { t } = useI18n();
  const dow = new Date().getDay();
  const today = groups.filter((g) => (g.days || []).includes(dow)).sort((a, b) => (a.start_time || "").localeCompare(b.start_time || ""));
  if (!today.length) return <Empty compact art="calendar" title={t.noSessionToday} hint={t.noSessionHint} />;
  return today.map((g) => (
    <div className="row" key={g.id}>
      <span className="slot"><Icon name="clock" size={16} />{g.start_time ? g.start_time.slice(0, 5) : "—"}</span>
      <span className="grow"><b>{g.subject}</b><br /><span className="lbl meta"><Icon name="teachers" size={14} />{T[g.teacher_id]?.name || t.noTeacher}{g.room ? <> · <Icon name="door" size={14} />{g.room}</> : null}</span></span>
      <Link href={`/attendance?g=${g.id}`}><button className="small"><Icon name="attendance" size={16} />{t.markAttendance}</button></Link>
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

  // The greeting only needs the centre's name, so it shows right away while the figures load.
  if (error) return <><Hello title={member.centre.name} /><ErrorBox msg={error} /></>;
  if (loading && !data) return <><Hello title={member.centre.name} /><Loading noHead /></>;
  const { lines, groups, students, T } = data;
  const exp = lines.reduce((a, l) => a + l.g.fee, 0);
  const col = data.payments.reduce((a, p) => a + p.amount, 0);
  const unpaid = lines.filter((l) => !l.p);
  const pct = exp ? Math.min(100, Math.round((col / exp) * 100)) : 0;
  const isOwner = member.role === "owner";

  return (
    <>
      <Hello title={member.centre.name} />
      <div className="grid">
        {isOwner && (
          <div className="card money">
            <Icon name="cash" className="deco" />
            <div className="lbl"><Icon name="payments" size={16} />{t.collected} · <span style={{ textTransform: "capitalize" }}>{monthLabel(month, lang)}</span></div>
            <div className="big">{fmt(col)} {t.da}</div>
            <div className="bar"><i style={{ width: `${pct}%` }} /></div>
            <div>{pct}% · {fmt(exp)} {t.da} {t.expected}</div>
          </div>
        )}
        {isOwner && (
          <div className="card stat">
            <span className="stat-ico bad"><Icon name="alert" /></span>
            <div><div className="lbl">{t.unpaid}</div><div className="kpi" style={{ color: "var(--bad)" }}>{fmt(Math.max(0, exp - col))} {t.da}</div><div className="lbl">{unpaid.length} {t.students.toLowerCase()}</div></div>
          </div>
        )}
        <div className="card stat">
          <span className="stat-ico"><Icon name="students" /></span>
          <div><div className="lbl">{t.students}</div><div className="kpi">{students.length}</div><div className="lbl">{groups.length} {t.groups.toLowerCase()}</div></div>
        </div>
        <div className="card"><h3><Icon name="calendar" size={18} />{t.today}</h3><TodayList groups={groups} T={T} /></div>
        <div className="card full">
          <h3><Icon name="payments" size={18} />{t.unpaidList} ({unpaid.length})</h3>
          {!lines.length && (groups.length
            ? <Empty compact art="notebook" title={t.noStudents} hint={t.emptyStudentsHint} action={<Link href="/students"><button className="pri small"><Icon name="plus" size={16} />{t.addStudent}</button></Link>} />
            : <Empty compact art="board" title={t.noGroups} hint={t.emptyGroupsHint} action={<Link href="/groups"><button className="pri small"><Icon name="plus" size={16} />{t.addGroup}</button></Link>} />)}
          {!!lines.length && !unpaid.length && <Empty compact art="done" title={t.allPaid} hint={t.allPaidHint} />}
          {unpaid.slice(0, 30).map((l) => (
            <div className="row" key={l.key}>
              <span className="who"><Avatar name={l.s.name} /><span><b>{l.s.name}</b><br /><span className="lbl">{l.g.subject} · {fmt(l.g.fee)} {t.da}</span></span></span>
              {l.s.parent_phone && <a className="wa small" target="_blank" rel="noopener noreferrer" href={waLink(l.s.parent_phone, t.msg(l.s.name, l.g.subject, monthLabel(month, lang), member.centre.name))}><Icon name="chat" size={16} />{t.remind}</a>}
              <button className="small" onClick={() => setCollect(l)}><Icon name="cash" size={16} />{t.collect}</button>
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
    const [from, to] = monthRange(month);
    // Both reads are independent, so they run at the same time.
    const [core, att] = await Promise.all([
      loadCore(member.centre.id, month, { withPayments: false }),
      supabase.from("attendance").select("group_id, day").eq("centre_id", member.centre.id).gte("day", from).lte("day", to).then(must),
    ]);
    const sessions = new Set(att.map((a) => `${a.group_id}|${a.day}`)).size;
    return { ...core, sessions };
  }, [member.centre.id, month]);

  if (error) return <><Hello title={t.teacherHome} /><ErrorBox msg={error} /></>;
  if (loading && !data) return <><Hello title={t.teacherHome} /><Loading noHead /></>;
  return (
    <>
      <Hello title={t.teacherHome} />
      <div className="grid">
        <div className="card full"><h3><Icon name="calendar" size={18} />{t.today}</h3><TodayList groups={data.groups} T={data.T} /></div>
        <div className="card stat">
          <span className="stat-ico ok"><Icon name="attendance" /></span>
          <div><div className="lbl">{t.thisMonthSessions} · <span style={{ textTransform: "capitalize" }}>{monthLabel(month, lang)}</span></div><div className="kpi">{data.sessions}</div></div>
        </div>
        <div className="card"><h3><Icon name="groups" size={18} />{t.groups}</h3>
          {data.groups.map((g) => (
            <div key={g.id} className="row">
              <span className="subj"><Icon name={subjectIcon(g.subject)} /></span>
              <span className="grow"><b>{g.subject}</b><br /><span className="lbl">{(g.days || []).map((d) => t.days[d]).join(" / ")} {g.start_time ? g.start_time.slice(0, 5) : ""}</span></span>
            </div>
          ))}
          {!data.groups.length && <Empty compact art="board" title={t.noGroups} />}
        </div>
      </div>
    </>
  );
}
