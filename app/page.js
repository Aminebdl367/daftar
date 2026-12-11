"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import { Mark } from "@/components/Illustration";

export default function Home() {
  const { session, member, ready } = useApp();
  const { t } = useI18n();
  const router = useRouter();
  useEffect(() => {
    if (!ready) return;
    if (!session) router.replace("/login");
    else if (!member) router.replace("/onboarding");
    else router.replace("/dashboard");
  }, [ready, session, member, router]);
  return <div className="auth"><div className="loadbox"><Mark size={56} /><p className="lbl">{t.loading}</p></div></div>;
}
