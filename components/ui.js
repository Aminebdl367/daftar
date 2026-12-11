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

// A screen's banner: title, a line under it, buttons, and a small drawing on the end side.
export function Hero({ art = "board", title, sub, eyebrow, children }) {
  return (
    <div className="hello hero">
      <div>
        {eyebrow && <p className="lbl eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {sub && <p className="lbl">{sub}</p>}
        {children && <div className="hero-act">{children}</div>}
      </div>
      <Illustration name={art} height={104} />
    </div>
  );
}

// Round progress gauge, e.g. attendance rate. `tone` is ok, due or bad.
export function Ring({ value = 0, size = 88, tone = "ok", children }) {
  const r = 15.5, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, value));
  return (
    <span className={`ring ${tone}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 36 36" width={size} height={size} aria-hidden="true">
        <circle cx="18" cy="18" r={r} className="ring-bg" />
        <circle cx="18" cy="18" r={r} className="ring-fg" strokeDasharray={`${(v / 100) * c} ${c}`} transform="rotate(-90 18 18)" />
      </svg>
      <span className="ring-txt">{children ?? `${Math.round(v)}%`}</span>
    </span>
  );
}

// One bar split into coloured parts, with a legend: [{ key, label, value, icon }].
export function StackBar({ parts, unit }) {
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  return (
    <>
      <div className="stackbar" role="img" aria-label={parts.map((p) => `${p.label} ${p.value}`).join(", ")}>
        {parts.filter((p) => p.value > 0).map((p) => <i key={p.key} className={`seg-${p.key}`} style={{ width: `${(p.value / total) * 100}%` }} />)}
      </div>
      <div className="legend">
        {parts.filter((p) => p.value > 0).map((p) => (
          <span key={p.key}><i className={`dot seg-${p.key}`} />{p.label} · <b>{p.text}</b>{unit ? ` ${unit}` : ""} <span className="lbl">({Math.round((p.value / total) * 100)}%)</span></span>
        ))}
      </div>
    </>
  );
}
