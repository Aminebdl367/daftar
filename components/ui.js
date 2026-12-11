"use client";
import Icon from "./Icon";
import Illustration from "./Illustration";
import { useI18n } from "@/lib/i18n";
import { monthLabel, shiftMonth } from "@/lib/utils";

// Title of a screen: icon tile, title, optional line under it and an action on the end side.
export function PageHead({ icon, title, sub, children }) {
  return (
    <div className="ph">
      <span className="ph-ico"><Icon name={icon} size={22} /></span>
      <div className="ph-txt">
        <h1>{title}</h1>
        {sub && <p className="lbl">{sub}</p>}
      </div>
      {children && <div className="ph-act">{children}</div>}
    </div>
  );
}

// Friendly empty state: a small scene, one line that says what is missing, one hint, one action.
export function Empty({ art = "notebook", title, hint, action, compact = false }) {
  return (
    <div className={`emptybox${compact ? " compact" : ""}`}>
      <Illustration name={art} height={compact ? 84 : 116} />
      <p className="emptybox-t">{title}</p>
      {hint && <p className="lbl">{hint}</p>}
      {action}
    </div>
  );
}

// Initials in a soft circle, so long lists of names are easier to scan.
export function Avatar({ name = "", size = 38 }) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const ini = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] || "?").slice(0, 2);
  return <span className="av" style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">{ini.toUpperCase()}</span>;
}

// Placeholder rows while data loads, instead of a bare "Loading…" line.
export function Loading({ noHead = false }) {
  const { t } = useI18n();
  return (
    <div className="skel" role="status" aria-label={t.loading}>
      {!noHead && <div className="sk sk-h" />}
      <div className="sk-grid"><div className="sk sk-card" /><div className="sk sk-card" /></div>
      <div className="sk sk-row" /><div className="sk sk-row" /><div className="sk sk-row" />
    </div>
  );
}

export function ErrorBox({ msg }) {
  return <p className="err errbox"><Icon name="alert" size={18} /> <span>{msg}</span></p>;
}

// Previous / next month, with arrows that mirror in Arabic.
export function MonthSwitch({ month, setMonth }) {
  const { t, lang } = useI18n();
  return (
    <div className="msw">
      <button type="button" className="icobtn" aria-label={t.prevMonth} onClick={() => setMonth(shiftMonth(month, -1))}><Icon name="back" /></button>
      <b><Icon name="calendar" size={18} /> {monthLabel(month, lang)}</b>
      <button type="button" className="icobtn" aria-label={t.nextMonth} onClick={() => setMonth(shiftMonth(month, 1))}><Icon name="next" /></button>
    </div>
  );
}
