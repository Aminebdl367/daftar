"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import LangSwitch from "@/components/LangSwitch";
import Icon from "@/components/Icon";
import Modal from "@/components/Modal";
import { Mark } from "@/components/Illustration";
import { NAV, EXTRA } from "@/lib/nav";

// On phones the bottom bar holds at most 5 buttons: the first 4 pages, then "More" for the rest.
const PHONE_SLOTS = 4;

export default function AppLayout({ children }) {
  const { session, member, ready } = useApp();
  const { t } = useI18n();
  const router = useRouter();
  const path = usePathname();
  const here = path.split("/")[1];
  const allowed = member ? NAV[member.role] : [];
  const reachable = member ? [...allowed, ...(EXTRA[member.role] || [])] : [];
  const [sheet, setSheet] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!session) router.replace("/login");
    else if (!member) router.replace("/onboarding");
    else if (!reachable.includes(here)) router.replace("/dashboard");
  }, [ready, session, member, here, reachable, router]);

  useEffect(() => { setSheet(false); }, [path]);

  if (!ready || !member || !reachable.includes(here)) {
    return <div className="auth"><div className="loadbox"><Mark size={56} /><p className="lbl">{t.loading}</p></div></div>;
  }

  const needMore = allowed.length > PHONE_SLOTS + 1;
  const extra = needMore ? allowed.slice(PHONE_SLOTS) : [];

  return (
    <>
      <header className="top">
        <div className="brand">
          <Mark size={36} reversed />
          <div>
            <b>{t.appName}</b>
            <small>{member.centre?.name}{member.centre?.city ? ` · ${member.centre.city}` : ""} · {t.roles[member.role]}</small>
          </div>
        </div>
        <LangSwitch />
      </header>
      <nav className="nav" aria-label={t.menu}>
        {allowed.map((k) => (
          <Link key={k} href={`/${k}`} className={`${here === k ? "on" : ""} ${extra.includes(k) ? "extra" : ""}`} aria-current={here === k ? "page" : undefined}>
            <Icon name={k} size={22} /><span>{t[k]}</span>
          </Link>
        ))}
        {needMore && (
          <button type="button" className={`more ${extra.includes(here) ? "on" : ""}`} onClick={() => setSheet(true)} aria-haspopup="dialog">
            <Icon name="more" size={22} /><span>{t.more}</span>
          </button>
        )}
      </nav>
      <main className="wrap">{children}</main>
      {sheet && (
        <Modal title={t.more} onClose={() => setSheet(false)}>
          <div className="sheet-list">
            {extra.map((k) => (
              <Link key={k} href={`/${k}`} className={here === k ? "on" : ""} onClick={() => setSheet(false)}>
                <Icon name={k} /><span>{t[k]}</span>
              </Link>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}
