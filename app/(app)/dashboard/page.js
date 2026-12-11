"use client";
import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import { useLoad, must } from "@/lib/useLoad";
import { loadCore } from "@/lib/data";
import { currentMonth, fmt, monthLabel, monthRange, shortMonth } from "@/lib/utils";
import { loadOwed, payable } from "@/lib/balance";
import { loadReminderLog, logReminder, reminderLink, RemindedTag, ReminderQueue } from "@/components/Reminders";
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
  const [data, reload, loading, error] = useLoad(async () => {
    const [core, owed, reminded] = await Promise.all([loadCore(member.centre.id, month), loadOwed(member.centre.id), loadReminderLog(member.centre.id)]);
    return { ...core, owed, reminded };
  }, [member.centre.id, month]);
  const [collect, setCollect] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [queue, setQueue] = useState(false);
  const [sentNow, setSentNow] = useState({});

  // The greeting only needs the centre's name, so it shows right away while the figures load.
  if (error) return <><Hello title={member.centre.name} /><ErrorBox msg={error} /></>;
  if (loading && !data) return <><Hello title={member.centre.name} /><Loading noHead /></>;
  const { lines, groups, students, T, G, S, owed } = data;
  const exp = lines.reduce((a, l) => a + l.g.fee, 0);
  const col = data.payments.reduce((a, p) => a + p.amount, 0);
  const pct = exp ? Math.min(100, Math.round((col / exp) * 100)) : 0;
  const isOwner = member.role === "owner";
  // One row per student who owes anything, this month or earlier, biggest amount first.
  const debtors = Object.entries(owed.byStudent).filter(([sid]) => S[sid]).map(([sid, entry]) => ({ s: S[sid], entry }))
    .sort((a, b) => b.entry.total - a.entry.total || a.s.name.localeCompare(b.s.name));
  const remindable = debtors.filter((d) => d.s.parent_phone);
  const lastSent = (sid) => sentNow[sid] || data.reminded[sid];
  const markSent = (sid) => setSentNow((m) => ({ ...m, [sid]: new Date().toISOString() }));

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
            <div><div className="lbl">{t.unpaidKpi}</div><div className="kpi" style={{ color: "var(--bad)" }}>{fmt(owed.total)} {t.da}</div><div className="lbl">{debtors.length} {t.students.toLowerCase()}</div></div>
          </div>
        )}
        <div className="card stat">
          <span className="stat-ico"><Icon name="students" /></span>
          <div><div className="lbl">{t.students}</div><div className="kpi">{students.length}</div><div className="lbl">{groups.length} {t.groups.toLowerCase()}</div></div>
        </div>
        <div className="card"><h3><Icon name="calendar" size={18} />{t.today}</h3><TodayList groups={groups} T={T} /></div>
        <div className="card full">
          <div className="cardhead">
            <h3><Icon name="payments" size={18} />{t.unpaidList} ({debtors.length})</h3>
            {!!remindable.length && <button className="small wa-btn" onClick={() => setQueue(true)}><Icon name="send" size={16} />{t.remindAll(remindable.length)}</button>}
          </div>
          {debtors.length > remindable.length && <p className="lbl" style={{ marginTop: 0 }}>{t.noPhoneN(debtors.length - remindable.length)}</p>}
          {!lines.length && !debtors.length && (groups.length
            ? <Empty compact art="notebook" title={t.noStudents} hint={t.emptyStudentsHint} action={<Link href="/students"><button className="pri small"><Icon name="plus" size={16} />{t.addStudent}</button></Link>} />
            : <Empty compact art="board" title={t.noGroups} hint={t.emptyGroupsHint} action={<Link href="/groups"><button className="pri small"><Icon name="plus" size={16} />{t.addGroup}</button></Link>} />)}
          {!!lines.length && !debtors.length && <Empty compact art="done" title={t.allPaid} hint={t.allPaidHint} />}
          {debtors.slice(0, 40).map(({ s, entry }) => {
            const opts = payable(entry, G);
            const n = new Set(entry.months.map((m) => m.month)).size;
            return (
              <div className="row" key={s.id}>
                <span className="who"><Avatar name={s.name} /><span><b>{s.name}</b><br />
                  <span className="lbl">{[...new Set(entry.months.map((m) => G[m.group_id]?.subject))].join(", ")} · {t.nMonths(n)}</span>
                  <span className="minimonths">{[...new Set(entry.months.map((m) => m.month))].slice(-6).map((m) => <i key={m}>{shortMonth(m, lang)}</i>)}</span></span></span>
                <span className="tag due"><Icon name="clock" />{fmt(entry.total)} {t.da}</span>
                <RemindedTag at={lastSent(s.id)} />
                {s.parent_phone && <a className="wa small" target="_blank" rel="noopener noreferrer" onClick={() => { logReminder(member, s, entry.total); markSent(s.id); }}
                  href={reminderLink({ s, entry, G, t, lang, centre: member.centre.name })}><Icon name="chat" size={16} />{t.remind}</a>}
                {!!opts.length && <button className="small" onClick={() => setCollect({ line: { s, g: opts[0].g }, opts })}><Icon name="cash" size={16} />{t.collect}</button>}
              </div>
            );
          })}
        </div>
      </div>
      {queue && <ReminderQueue items={remindable} G={G} onClose={() => setQueue(false)} onSent={markSent} />}
      {collect && <CollectModal line={collect.line} month={month} options={collect.opts} onClose={() => setCollect(null)} onDone={(l) => { setCollect(null); setReceipt(l); reload(); }} />}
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
