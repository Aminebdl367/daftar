"use client";
import { useState } from "react";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import { useLoad } from "@/lib/useLoad";
import { loadCore } from "@/lib/data";
import { cardCode, currentMonth, parentUrl } from "@/lib/utils";
import Icon from "@/components/Icon";
import QR from "@/components/QR";
import { Mark } from "@/components/Illustration";
import { Avatar, Empty, ErrorBox, Hero, Loading } from "@/components/ui";

// Printable student cards (credit-card size, 10 per A4 sheet). The QR holds the student's private link:
// a parent who scans it sees the follow-up page, and staff scan it on the Attendance page.
export default function Cards() {
  const { member } = useApp();
  const { t } = useI18n();
  const [data, , loading, error] = useLoad(() => loadCore(member.centre.id, currentMonth(), { withPayments: false }), [member.centre.id]);
  const [gf, setGf] = useState("all");
  const [q, setQ] = useState("");

  if (error) return <ErrorBox msg={error} />;
  if (loading && !data) return <Loading />;
  const { students, groups, enrollments, G } = data;
  const inGroup = gf === "all" ? null : new Set(enrollments.filter((e) => e.group_id === gf).map((e) => e.student_id));
  const list = students.filter((s) => (!inGroup || inGroup.has(s.id)) && s.name.toLowerCase().includes(q.toLowerCase()));
  const centre = member.centre;

  return (
    <>
      <div className="no-print">
        <Hero art="idcard" title={t.cards} sub={t.cardsHint}>
          <button className="pri" disabled={!list.length} onClick={() => window.print()}><Icon name="print" size={18} />{t.print} ({list.length})</button>
        </Hero>
        <div className="tools">
          <select value={gf} onChange={(e) => setGf(e.target.value)} aria-label={t.group}>
            <option value="all">{t.allGroups}</option>
            {groups.map((g) => <option key={g.id} value={g.id}>{g.subject}</option>)}
          </select>
          <label className="searchbox"><Icon name="search" /><input type="search" aria-label={t.search} placeholder={t.search} value={q} onChange={(e) => setQ(e.target.value)} /></label>
        </div>
        {!students.length && <div className="card"><Empty art="notebook" title={t.noStudents} hint={t.emptyStudentsHint} /></div>}
      </div>
      <div className="cardsheet">
        {list.map((s) => {
          const subj = enrollments.filter((e) => e.student_id === s.id && G[e.group_id]).map((e) => G[e.group_id].subject);
          return (
            <div className="idcard" key={s.id}>
              <div className="idtop"><Mark size={22} reversed /><span>{centre.name}{centre.city ? ` · ${centre.city}` : ""}</span></div>
              <div className="idbody">
                <div className="idtxt">
                  <Avatar name={s.name} size={30} />
                  <b>{s.name}</b>
                  <span>{t.levels[s.level]}</span>
                  {!!subj.length && <span className="idsubj">{subj.join(" · ")}</span>}
                </div>
                <div className="idqr">
                  <small className="idscan">{t.scanMe}</small>
                  <QR text={parentUrl(s.parent_token)} size={96} label={s.name} />
                  <small dir="ltr">{cardCode(s.parent_token)}</small>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
