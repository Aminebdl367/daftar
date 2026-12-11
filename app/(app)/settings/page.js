"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import Icon from "@/components/Icon";
import { Avatar, PageHead } from "@/components/ui";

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
      <PageHead icon="settings" title={t.settings} />
      <div className="grid">
        {isOwner && (
          <form className="card" onSubmit={save}>
            <h3><Icon name="school" size={18} />{t.centre}</h3>
            <label className="f" htmlFor="cn">{t.centreName}</label>
            <input id="cn" value={name} onChange={(e) => setName(e.target.value)} required />
            <label className="f" htmlFor="cc">{t.city}</label>
            <input id="cc" value={city} onChange={(e) => setCity(e.target.value)} />
            <div className="btns"><button className="pri" disabled={busy}><Icon name="check" size={18} />{t.save}</button></div>
          </form>
        )}
        <div className="card">
          <h3><Icon name="globe" size={18} />{t.language}</h3>
          <div className="btns" style={{ marginTop: 0 }}>
            <button className={lang === "fr" ? "pri" : ""} aria-pressed={lang === "fr"} lang="fr" onClick={() => setLang("fr")}>{lang === "fr" && <Icon name="check" size={18} />}Français</button>
            <button className={lang === "ar" ? "pri" : ""} aria-pressed={lang === "ar"} lang="ar" onClick={() => setLang("ar")}>{lang === "ar" && <Icon name="check" size={18} />}العربية</button>
          </div>
          <div className="row" style={{ marginTop: 18, borderTop: "1px solid var(--line)" }}>
            <span className="who"><Avatar name={session?.user?.email || "?"} /><span><b dir="ltr" style={{ wordBreak: "break-all" }}>{session?.user?.email}</b><br /><span className="lbl">{t.roles[member.role]} · {member.centre.name}</span></span></span>
          </div>
          <div className="btns"><button className="danger" onClick={() => supabase.auth.signOut()}><Icon name="logout" size={18} />{t.signOut}</button></div>
        </div>
      </div>
    </>
  );
}
