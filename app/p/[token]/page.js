"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useI18n } from "@/lib/i18n";
import { fmt, monthLabel, shortDate } from "@/lib/utils";
import Icon, { subjectIcon } from "@/components/Icon";
import { Mark } from "@/components/Illustration";
import LangSwitch from "@/components/LangSwitch";
import { Avatar, Loading, Ring } from "@/components/ui";
import Illustration from "@/components/Illustration";

// What a parent sees from the link sent on WhatsApp (or the card's QR): one child, no account, no app.
// The data comes from one database function that only answers for this link's student.
export default function ParentPage() {
  const { token } = useParams();
  const { t, lang, setLang } = useI18n();
  const [v, setV] = useState(undefined);

  useEffect(() => {
    // Parents get Arabic unless they already chose a language on this phone.
    try { if (!localStorage.getItem("daftar-lang")) setLang("ar"); } catch {}
  }, [setLang]);

  useEffect(() => {
    supabase.rpc("parent_view", { p_token: String(token || "").toLowerCase() }).then(({ data, error }) => setV(error ? null : data));
  }, [token]);

  if (v === undefined) return <div className="wrap"><Loading /></div>;
  if (!v) return <div className="auth"><div className="card" style={{ textAlign: "center" }}><Mark size={56} /><p>{t.linkInvalid}</p></div></div>;

  const G = Object.fromEntries(v.groups.map((g) => [g.id, g]));
  const owed = v.unpaid.reduce((a, u) => a + u.fee - u.paid, 0);
  const present = v.attendance.filter((a) => a.present).length;

  return (
    <>
      <header className="top">
        <div className="brand">
          <Mark size={36} reversed />
          <div><b>{v.centre.name}</b><small>{v.centre.city || t.parentTitle}</small></div>
        </div>
        <LangSwitch />
      </header>
      <main className="wrap">
        <div className="hello hero kid">
          <Avatar name={v.student.name} size={56} />
          <div>
            <p className="lbl eyebrow">{t.parentTitle}</p>
            <h1>{v.student.name}</h1>
            <p className="lbl">{t.levels[v.student.level]} · {v.groups.length} {t.groups.toLowerCase()}</p>
          </div>
          <Illustration name={owed ? "phone" : "done"} height={96} />
        </div>
        <div className="grid">
          <div className={`card stat owedcard ${owed ? "bad" : "ok"}`}>
            <span className={`stat-ico ${owed ? "bad" : "ok"}`}><Icon name={owed ? "clock" : "check"} /></span>
            <div>
              <div className="lbl">{t.owed}</div>
              <div className="kpi" style={{ color: owed ? "var(--bad)" : "var(--ok)" }}>{owed ? `${fmt(owed)} ${t.da}` : t.balanceOk}</div>
              <div className="lbl">{owed ? t.nMonths(new Set(v.unpaid.map((u) => u.month)).size) : t.allPaidParent}</div>
            </div>
          </div>
          <div className="card stat">
            <Ring value={v.attendance.length ? (present / v.attendance.length) * 100 : 0} size={76} tone={!v.attendance.length || present / v.attendance.length >= 0.8 ? "ok" : present / v.attendance.length >= 0.6 ? "due" : "bad"}>
              {v.attendance.length ? undefined : "—"}
            </Ring>
            <div><div className="lbl">{t.attendanceRate}</div>
              <div className="kpi">{v.attendance.length ? `${present}/${v.attendance.length}` : "—"}</div>
              <div className="lbl">{v.attendance.length ? t.presentOf(present, v.attendance.length) : t.noAttendanceYet}</div></div>
          </div>
          {!!v.unpaid.length && (
            <div className="card full">
              <h3><Icon name="clock" size={18} />{t.monthsOwed}</h3>
              <div className="monthchips">
                {v.unpaid.map((u) => (
                  <span className="mchip" key={`${u.group_id}|${u.month}`}>
                    <span className="subj"><Icon name={subjectIcon(G[u.group_id]?.subject)} size={18} /></span>
                    <span><b style={{ textTransform: "capitalize" }}>{monthLabel(u.month, lang)}</b><br /><span className="lbl">{G[u.group_id]?.subject}</span></span>
                    <b className="num">{fmt(u.fee - u.paid)} {t.da}</b>
                  </span>
                ))}
              </div>
            </div>
          )}
          {!!v.attendance.length && (
            <div className="card full">
              <h3><Icon name="attendance" size={18} />{t.lastSessions}</h3>
              <div className="dots">
                {[...v.attendance].reverse().map((a) => (
                  <span key={`${a.group_id}|${a.day}`} className={`dotday ${a.present ? "p" : "a"}`} title={`${shortDate(a.day, lang)} · ${G[a.group_id]?.subject || ""} · ${a.present ? t.present : t.absent}`}>
                    <Icon name={a.present ? "check" : "x"} size={14} />
                    <small>{shortDate(a.day, lang)}</small>
                  </span>
                ))}
              </div>
              <div className="legend"><span><i className="dot seg-ok" />{t.present}</span><span><i className="dot seg-bad" />{t.absent}</span></div>
            </div>
          )}
          <div className="card full">
            <h3><Icon name="groups" size={18} />{t.groups}</h3>
            {v.groups.map((g) => (
              <div className="row" key={g.id}>
                <span className="subj"><Icon name={subjectIcon(g.subject)} /></span>
                <span className="grow"><b>{g.subject}</b><br />
                  <span className="lbl meta"><Icon name="calendar" size={14} />{(g.days || []).map((d) => t.days[d]).join(" / ")} {g.start_time ? g.start_time.slice(0, 5) : ""}{g.teacher ? <> · <Icon name="teachers" size={14} />{g.teacher}</> : null}{g.room ? <> · <Icon name="door" size={14} />{g.room}</> : null}</span></span>
                <span className="tag">{fmt(g.fee)} {t.perMonth}</span>
              </div>
            ))}
          </div>
          {!!v.payments.length && (
            <div className="card full">
              <h3><Icon name="receipt" size={18} />{t.payHistory}</h3>
              {v.payments.map((p) => (
                <div className="row" key={p.receipt_no}>
                  <span className="subj paidtile"><Icon name="receipt" size={18} /></span>
                  <span className="grow"><b style={{ textTransform: "capitalize" }}>{monthLabel(p.month, lang)}</b> · {G[p.group_id]?.subject || ""}<br /><span className="lbl">{t.receiptNo} {p.receipt_no} · {shortDate(p.paid_on, lang)}</span></span>
                  <span className="tag paid"><Icon name="check" />{fmt(p.amount)} {t.da}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <p className="lbl madewith"><Mark size={18} />{t.madeWith}</p>
      </main>
    </>
  );
}
