"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/lib/app";
import { useI18n } from "@/lib/i18n";
import { useLoad, must } from "@/lib/useLoad";
import Icon from "@/components/Icon";
import { Avatar, ErrorBox, Loading, PageHead } from "@/components/ui";

export default function Staff() {
  const { member, toast } = useApp();
  const { t } = useI18n();
  const [data, reload, loading, error] = useLoad(async () => {
    const [members, teachers] = await Promise.all([
      supabase.from("members").select("*").eq("centre_id", member.centre.id).order("created_at").then(must),
      supabase.from("teachers").select("id, name").eq("centre_id", member.centre.id).eq("active", true).order("name").then(must),
    ]);
    return { members, teachers };
  }, [member.centre.id]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("receptionist");
  const [teacherId, setTeacherId] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function invite(e) {
    e.preventDefault();
    setErr("");
    if (role === "teacher" && !teacherId) { setErr(`${t.linkTeacher}: ${t.required}`); return; }
    setBusy(true);
    const { error } = await supabase.from("members").insert({
      centre_id: member.centre.id, email: email.trim().toLowerCase(), role, teacher_id: role === "teacher" ? teacherId : null,
    });
    setBusy(false);
    if (error) { setErr(error.message); return; }
    setEmail(""); setTeacherId(""); toast(t.saved); reload();
  }
  async function remove(id) {
    if (!window.confirm(t.confirmDelete)) return;
    const { error } = await supabase.from("members").delete().eq("id", id);
    if (error) toast(error.message); else reload();
  }

  if (error) return <ErrorBox msg={error} />;
  if (loading && !data) return <Loading />;
  const tName = Object.fromEntries(data.teachers.map((x) => [x.id, x.name]));

  return (
    <>
      <PageHead icon="staff" title={t.staff} sub={String(data.members.length)} />
      <div className="grid">
        <div className="card">
          {data.members.map((m) => (
            <div className="row" key={m.id}>
              <span className="who"><Avatar name={m.email} size={36} /><span><b dir="ltr" style={{ wordBreak: "break-all" }}>{m.email}</b><br /><span className="lbl">{t.roles[m.role]}{m.teacher_id ? ` · ${tName[m.teacher_id] || ""}` : ""}</span></span></span>
              <span className={`tag ${m.user_id ? "paid" : "due"}`}><Icon name={m.user_id ? "check" : "mail"} />{m.user_id ? t.active : t.pending}</span>
              {m.role !== "owner" && <button className="small danger" aria-label={`${t.delete} ${m.email}`} onClick={() => remove(m.id)}><Icon name="trash" size={16} />{t.delete}</button>}
            </div>
          ))}
        </div>
        <form className="card" onSubmit={invite}>
          <h3><Icon name="userPlus" size={18} />{t.inviteStaff}</h3>
          <label className="f" htmlFor="ie">{t.email}</label>
          <input id="ie" type="email" dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <label className="f" htmlFor="ir">{t.role}</label>
          <select id="ir" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="receptionist">{t.roles.receptionist}</option>
            <option value="teacher">{t.roles.teacher}</option>
          </select>
          {role === "teacher" && <>
            <label className="f" htmlFor="it">{t.linkTeacher}</label>
            <select id="it" value={teacherId} onChange={(e) => setTeacherId(e.target.value)}>
              <option value="">—</option>
              {data.teachers.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
            {!data.teachers.length && <p className="lbl">{t.noTeachers}</p>}
          </>}
          {err && <p className="err errbox"><Icon name="alert" size={18} /><span>{err}</span></p>}
          <div className="btns"><button className="pri" disabled={busy}><Icon name="plus" size={18} />{t.add}</button></div>
          <p className="lbl">{t.inviteHint}</p>
        </form>
      </div>
    </>
  );
}
