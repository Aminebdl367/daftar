"use client";
import { useState } from "react";
import Modal from "./Modal";
import Icon from "./Icon";
import { Avatar } from "./ui";
import Illustration from "./Illustration";
import { supabase } from "@/lib/supabase";
import { useI18n } from "@/lib/i18n";
import { useApp } from "@/lib/app";
import { must } from "@/lib/useLoad";
import { owedText } from "@/lib/balance";
import { fmt, parentUrl, shortDate, waLink } from "@/lib/utils";

// Latest WhatsApp reminder per student over the last 60 days: { [studentId]: isoDateTime }.
export async function loadReminderLog(centreId) {
  const since = new Date(Date.now() - 60 * 864e5).toISOString();
  const rows = await supabase.from("reminders").select("student_id, sent_at").eq("centre_id", centreId)
    .gte("sent_at", since).order("sent_at", { ascending: false }).limit(1000).then(must);
  const out = {};
  rows.forEach((r) => { if (!out[r.student_id]) out[r.student_id] = r.sent_at; });
  return out;
}

// The prepared WhatsApp message for one student: every month owed, the total and the parent link.
export function reminderLink({ s, entry, G, t, lang, centre }) {
  const text = t.msgOwed(s.name, owedText(entry, G, lang, t.da), fmt(entry.total), s.parent_token ? parentUrl(s.parent_token) : "", centre);
  return waLink(s.parent_phone, text);
}

export function logReminder(member, s, amount) {
  // Only a record for the "reminded on" tag: a failure here must not stop the message.
  supabase.from("reminders").insert({ centre_id: member.centre.id, student_id: s.id, amount }).then(() => {}, () => {});
}

export function RemindedTag({ at }) {
  const { t, lang } = useI18n();
  if (!at) return null;
  return <span className="tag"><Icon name="check" />{t.remindedOn(shortDate(at, lang))}</span>;
}

// Goes through the parents to remind one by one: each tap opens WhatsApp with the message ready,
// the owner presses Send there, comes back, and the next parent is shown.
export function ReminderQueue({ items, G, onClose, onSent }) {
  const { t, lang } = useI18n();
  const { member } = useApp();
  const [i, setI] = useState(0);
  const cur = items[i];
  const done = i >= items.length;

  return (
    <Modal title={t.reminders} onClose={onClose}>
      <div className="bar plain"><i style={{ width: `${(Math.min(i, items.length) / items.length) * 100}%` }} /></div>
      {done ? (
        <div className="emptybox compact">
          <Illustration name="done" height={110} />
          <p className="emptybox-t">{t.remindersDone}</p>
        </div>
      ) : (
        <>
          <p className="lbl" style={{ marginTop: 0 }}><b>{t.reminderOf(i + 1, items.length)}</b> · {t.remindHint}</p>
          <div className="row" style={{ borderTop: 0 }}>
            <span className="who"><Avatar name={cur.s.name} /><span><b>{cur.s.name}</b><br /><span className="lbl meta"><Icon name="phone" size={14} /><span dir="ltr">{cur.s.parent_phone}</span></span></span></span>
            <span className="tag due"><Icon name="clock" />{fmt(cur.entry.total)} {t.da}</span>
          </div>
          <div className="wachat">
            <div className="wabubble" dir="auto">
              {t.msgOwed(cur.s.name, owedText(cur.entry, G, lang, t.da), fmt(cur.entry.total), cur.s.parent_token ? parentUrl(cur.s.parent_token) : "", member.centre.name)}
            </div>
          </div>
          <div className="btns">
            <a className="wa" target="_blank" rel="noopener noreferrer"
              href={reminderLink({ s: cur.s, entry: cur.entry, G, t, lang, centre: member.centre.name })}
              onClick={() => { logReminder(member, cur.s, cur.entry.total); onSent?.(cur.s.id); setTimeout(() => setI((x) => x + 1), 400); }}>
              <Icon name="chat" size={18} />{t.openWhatsApp}
            </a>
            <button type="button" onClick={() => setI((x) => x + 1)}><Icon name="next" size={18} />{t.skip}</button>
          </div>
        </>
      )}
      <div className="btns"><button type="button" onClick={onClose}>{t.close}</button></div>
    </Modal>
  );
}
