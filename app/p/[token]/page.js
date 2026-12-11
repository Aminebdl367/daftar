"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useI18n } from "@/lib/i18n";
import { fmt, monthLabel, shortDate } from "@/lib/utils";
import Icon, { subjectIcon } from "@/components/Icon";
import { Mark } from "@/components/Illustration";
import LangSwitch from "@/components/LangSwitch";
import { Loading } from "@/components/ui";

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
        <div className="hello"><div><p className="lbl">{t.parentTitle}</p><h1>{v.student.name}</h1><p className="lbl">{t.levels[v.student.level]}</p></div></div>
        <div className="grid">
          <div className={`card stat`}>
            <span className={`stat-ico ${owed ? "bad" : "ok"}`}><Icon name={owed ? "alert" : "check"} /></span>
            <div>
              <div className="lbl">{t.owed}</div>
              <div className="kpi" style={{ color: owed ? "var(--bad)" : "var(--ok)" }}>{fmt(owed)} {t.da}</div>
              {!owed && <div className="lbl">{t.allPaidParent}</div>}
            </div>
          </div>
          <div className="card stat">
            <span className="stat-ico ok"><Icon name="attendance" /></span>
            <div><div className="lbl">{t.attendance60}</div>
              <div className="kpi">{v.attendance.length ? `${present}/${v.attendance.length}` : "—"}</div>
              <div className="lbl">{v.attendance.length ? t.presentOf(present, v.attendance.length) : t.noAttendanceYet}</div></div>
          </div>
          {!!v.unpaid.length && (
            <div className="card full">
              <h3><Icon name="clock" size={18} />{t.totalOwed}</h3>
              {v.unpaid.map((u) => (
                <div className="row" key={`${u.group_id}|${u.month}`}>
                  <span className="grow"><b>{G[u.group_id]?.subject}</b><br /><span className="lbl" style={{ textTransform: "capitalize" }}>{monthLabel(u.month, lang)}</span></span>
                  <span className="tag due">{fmt(u.fee - u.paid)} {t.da}</span>
                </div>
              ))}
            </div>
          )}
          <div className="card full">
            <h3><Icon name="groups" size={18} />{t.groups}</h3>
            {v.groups.map((g) => (
              <div className="row" key={g.id}>
                <span className="subj"><Icon name={subjectIcon(g.subject)} /></span>
                <span className="grow"><b>{g.subject}</b><br />
                  <span className="lbl">{(g.days || []).map((d) => t.days[d]).join(" / ")} {g.start_time ? g.start_time.slice(0, 5) : ""}{g.teacher ? ` · ${g.teacher}` : ""}{g.room ? ` · ${g.room}` : ""}</span></span>
                <span className="lbl">{fmt(g.fee)} {t.perMonth}</span>
              </div>
            ))}
          </div>
          {!!v.attendance.length && (
            <div className="card full">
              <h3><Icon name="attendance" size={18} />{t.attendance60}</h3>
              <div className="chips">
                {v.attendance.map((a) => (
                  <span key={`${a.group_id}|${a.day}`} className={`tag ${a.present ? "paid" : "due"}`}>
                    <Icon name={a.present ? "check" : "x"} />{shortDate(a.day, lang)} · {G[a.group_id]?.subject || ""}
                  </span>
                ))}
              </div>
            </div>
          )}
          {!!v.payments.length && (
            <div className="card full">
              <h3><Icon name="receipt" size={18} />{t.payHistory}</h3>
              {v.payments.map((p) => (
                <div className="row" key={p.receipt_no}>
                  <span className="grow"><b>{G[p.group_id]?.subject || ""}</b><br /><span className="lbl"><span style={{ textTransform: "capitalize" }}>{monthLabel(p.month, lang)}</span> · {t.receiptNo} {p.receipt_no} · {shortDate(p.paid_on, lang)}</span></span>
                  <span className="tag paid"><Icon name="check" />{fmt(p.amount)} {t.da}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <p className="lbl" style={{ textAlign: "center", marginTop: 24 }}>{t.madeWith}</p>
      </main>
    </>
  );
}
