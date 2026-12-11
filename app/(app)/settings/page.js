"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";

export default function Settings() {
  const { member, session, toast, refreshMember } = useApp();
  const { t, lang, setLang } = useI18n();
  const [name, setName] = useState(member.centre.name);
  const [city, setCity] = useState(member.centre.city || "");
  const [busy, setBusy] = useState(false);
  const isOwner = member.role === "owner";

  async function save(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    const { error } = await supabase.from("centres").update({ name: name.trim(), city: city.trim() || null }).eq("id", member.centre.id);
    setBusy(false);
    if (error) { toast(error.message); return; }
    await refreshMember(); toast(t.saved);
  }

  return (
    <>
      <h1>{t.settings}</h1>
      <div className="grid">
        {isOwner && (
          <form className="card" onSubmit={save}>
            <h3>{t.centre}</h3>
            <label className="f" htmlFor="cn">{t.centreName}</label>
            <input id="cn" value={name} onChange={(e) => setName(e.target.value)} required />
            <label className="f" htmlFor="cc">{t.city}</label>
            <input id="cc" value={city} onChange={(e) => setCity(e.target.value)} />
            <div className="btns"><button className="pri" disabled={busy}>{t.save}</button></div>
          </form>
        )}
        <div className="card">
          <h3>{t.language}</h3>
          <div className="btns">
            <button className={lang === "fr" ? "pri" : ""} onClick={() => setLang("fr")}>Français</button>
            <button className={lang === "ar" ? "pri" : ""} onClick={() => setLang("ar")}>العربية</button>
          </div>
          <p className="lbl" style={{ marginTop: 18 }} dir="ltr">{session?.user?.email}</p>
          <p className="lbl">{t.roles[member.role]} · {member.centre.name}</p>
          <div className="btns"><button className="danger" onClick={() => supabase.auth.signOut()}>{t.signOut}</button></div>
        </div>
      </div>
    </>
  );
}
