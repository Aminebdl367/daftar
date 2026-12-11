"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import LangSwitch from "@/components/LangSwitch";
import Icon from "@/components/Icon";
import Illustration, { Mark } from "@/components/Illustration";

export default function Onboarding() {
  const { t } = useI18n();
  const { session, member, ready, refreshMember } = useApp();
  const router = useRouter();
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!ready) return;
    if (!session) router.replace("/login");
    else if (member) router.replace("/dashboard");
  }, [ready, session, member, router]);

  async function submit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true); setErr("");
    const { error } = await supabase.rpc("create_centre", { p_name: name.trim(), p_city: city.trim() || null });
    if (error) { setErr(error.message); setBusy(false); return; }
    await refreshMember();
    router.replace("/dashboard");
  }

  return (
    <div className="auth">
      <form className="card" onSubmit={submit}>
        <div className="auth-top">
          <div className="auth-brand"><Mark size={40} /><div className="logo">{t.appName}</div></div>
          <LangSwitch className="small" />
        </div>
        <div className="auth-art"><Illustration name="school" /></div>
        <h1 style={{ marginTop: 20, fontSize: 22 }}>{t.createCentre}</h1>
        <label className="f" htmlFor="cn">{t.centreName}</label>
        <input id="cn" required value={name} onChange={(e) => setName(e.target.value)} placeholder="École El Nadjah" />
        <label className="f" htmlFor="ct">{t.city}</label>
        <input id="ct" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Tiaret" />
        {err && <p className="err errbox"><Icon name="alert" size={18} /><span>{err}</span></p>}
        <div className="btns"><button className="pri" disabled={busy}><Icon name="school" size={18} />{t.createCentreBtn}</button></div>
        <p className="lbl" style={{ marginTop: 18 }}>{t.orAskInvite} <b dir="ltr">{session?.user?.email}</b></p>
        <button type="button" className="linkbtn" onClick={() => supabase.auth.signOut()}>{t.signOut}</button>
      </form>
    </div>
  );
}
