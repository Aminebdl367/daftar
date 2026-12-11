"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import LangSwitch from "@/components/LangSwitch";
import { NAV } from "@/lib/nav";

export default function AppLayout({ children }) {
  const { session, member, ready } = useApp();
  const { t } = useI18n();
  const router = useRouter();
  const path = usePathname();
  const here = path.split("/")[1];
  const allowed = member ? NAV[member.role] : [];

  useEffect(() => {
    if (!ready) return;
    if (!session) router.replace("/login");
    else if (!member) router.replace("/onboarding");
    else if (!allowed.includes(here)) router.replace("/dashboard");
  }, [ready, session, member, here, allowed, router]);

  if (!ready || !member || !allowed.includes(here)) {
    return <div className="auth"><p className="lbl">{t.loading}</p></div>;
  }

  return (
    <>
      <header className="top">
        <div className="brand">
          <b>{t.appName}</b>
          <small>{member.centre?.name}{member.centre?.city ? ` · ${member.centre.city}` : ""} · {t.roles[member.role]}</small>
        </div>
        <LangSwitch />
      </header>
      <nav className="nav">
        {allowed.map((k) => (
          <Link key={k} href={`/${k}`} className={here === k ? "on" : ""}>{t[k]}</Link>
        ))}
      </nav>
      <main className="wrap">{children}</main>
    </>
  );
}
