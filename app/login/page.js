"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import LangSwitch from "@/components/LangSwitch";
import Icon from "@/components/Icon";
import Illustration, { Mark } from "@/components/Illustration";

export default function Login() {
  const { t } = useI18n();
  const { session, member, ready } = useApp();
  const router = useRouter();
  const [mode, setMode] = useState("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (ready && session) router.replace(member ? "/dashboard" : "/onboarding");
  }, [ready, session, member, router]);

  async function submit(e) {
    e.preventDefault();
    setErr(""); setInfo(""); setBusy(true);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) setErr(error.message);
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(), password,
        options: { emailRedirectTo: typeof window !== "undefined" ? window.location.origin : undefined },
      });
      if (error) setErr(error.message);
      else if (!data.session) setInfo(t.checkEmail);
    }
    setBusy(false);
  }

  return (
    <div className="auth">
      <form className="card" onSubmit={submit}>
        <div className="auth-top">
          <div className="auth-brand">
            <Mark size={48} />
            <div>
              <div className="logo">{t.appName}</div>
              <div className="lbl">{t.tagline}</div>
            </div>
          </div>
          <LangSwitch className="small" />
        </div>
        <div className="auth-art"><Illustration name="board" /></div>
        {mode === "in" && (
          <ul className="feats">
            <li><Icon name="check" size={18} />{t.feat1}</li>
            <li><Icon name="check" size={18} />{t.feat2}</li>
            <li><Icon name="check" size={18} />{t.feat3}</li>
          </ul>
        )}
        <h1 style={{ marginTop: 20, fontSize: 22 }}>{mode === "in" ? t.signIn : t.signUp}</h1>
        <label className="f" htmlFor="em">{t.email}</label>
        <input id="em" type="email" dir="ltr" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <label className="f" htmlFor="pw">{t.password}</label>
        <input id="pw" type="password" dir="ltr" minLength={6} autoComplete={mode === "in" ? "current-password" : "new-password"} required value={password} onChange={(e) => setPassword(e.target.value)} />
        {err && <p className="err errbox"><Icon name="alert" size={18} /><span>{err}</span></p>}
        {info && <p className="okmsg"><Icon name="mail" size={18} /><span>{info}</span></p>}
        <div className="btns"><button className="pri" disabled={busy}><Icon name={mode === "in" ? "lock" : "userPlus"} size={18} />{mode === "in" ? t.signIn : t.signUp}</button></div>
        <button type="button" className="linkbtn" onClick={() => { setMode(mode === "in" ? "up" : "in"); setErr(""); setInfo(""); }}>
          {mode === "in" ? t.noAccount : t.haveAccount}
        </button>
        {mode === "up" && <p className="lbl">{t.invitedHint}</p>}
      </form>
    </div>
  );
}
