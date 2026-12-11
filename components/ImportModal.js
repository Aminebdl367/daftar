"use client";
import { useMemo, useState } from "react";
import Modal from "./Modal";
import Icon from "./Icon";
import Illustration from "./Illustration";
import { supabase } from "@/lib/supabase";
import { useI18n } from "@/lib/i18n";
import { useApp } from "@/lib/app";
import { currentMonth } from "@/lib/utils";
import { cleanPhone, guessColumns, guessLevel, parseDelimited, readSheetFile } from "@/lib/sheet";

const norm = (x) => String(x || "").trim().toLowerCase().replace(/\s+/g, " ");

// Brings a student list in from Excel, CSV or pasted cells: pick the columns, check the preview, import.
export default function ImportModal({ groups, students, onClose, onDone }) {
  const { t } = useI18n();
  const { member, toast } = useApp();
  const [rows, setRows] = useState(null);
  const [cols, setCols] = useState(null);
  const [header, setHeader] = useState(true);
  const [level, setLevel] = useState(2);
  const [startMonth, setStartMonth] = useState(currentMonth());
  const [paste, setPaste] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  function load(r) {
    if (!r.length) { setErr(t.badFile); return; }
    const g = guessColumns(r);
    setRows(r); setCols(g.cols); setHeader(g.header); setErr("");
  }
  async function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try { load(await readSheetFile(file)); } catch { setErr(t.badFile); }
  }

  const byGroupName = useMemo(() => Object.fromEntries(groups.map((g) => [norm(g.subject), g])), [groups]);
  const existing = useMemo(() => new Set(students.map((s) => `${norm(s.name)}|${cleanPhone(s.parent_phone)}`)), [students]);

  // What would be imported, row by row.
  const plan = useMemo(() => {
    if (!rows || !cols || cols.name < 0) return null;
    const body = header ? rows.slice(1) : rows;
    const seen = new Set(), out = [], missing = new Set();
    let skipped = 0;
    for (const r of body) {
      const name = [r[cols.name], cols.first >= 0 ? r[cols.first] : ""].filter(Boolean).join(" ").trim();
      if (!name) continue;
      const phone = cols.phone >= 0 ? cleanPhone(r[cols.phone]) : "";
      const key = `${norm(name)}|${phone}`;
      if (existing.has(key) || seen.has(key)) { skipped++; continue; }
      seen.add(key);
      const gids = [];
      if (cols.group >= 0 && r[cols.group]) {
        for (const part of String(r[cols.group]).split(/[,;/+،]| et | و /)) {
          const n = norm(part);
          if (!n) continue;
          const g = byGroupName[n] || groups.find((x) => norm(x.subject).includes(n) || n.includes(norm(x.subject)));
          if (g) { if (!gids.includes(g.id)) gids.push(g.id); } else missing.add(part.trim());
        }
      }
      out.push({ name: name.slice(0, 120), phone, level: guessLevel(cols.level >= 0 ? r[cols.level] : "", Number(level)), gids });
    }
    return { out, skipped, missing: [...missing] };
  }, [rows, cols, header, level, existing, byGroupName, groups]);

  async function run() {
    if (!plan?.out.length) return;
    setBusy(true); setErr("");
    // Ids are made here so the enrollments can point at the new students in the same import.
    const studs = plan.out.map((p) => ({ id: crypto.randomUUID(), centre_id: member.centre.id, name: p.name, level: p.level, parent_phone: p.phone || null }));
    const enrs = plan.out.flatMap((p, i) => p.gids.map((g) => ({ centre_id: member.centre.id, student_id: studs[i].id, group_id: g, start_month: startMonth })));
    for (let i = 0; i < studs.length; i += 200) {
      const { error } = await supabase.from("students").insert(studs.slice(i, i + 200));
      if (error) { setErr(error.message); setBusy(false); return; }
    }
    for (let i = 0; i < enrs.length; i += 500) {
      const { error } = await supabase.from("enrollments").insert(enrs.slice(i, i + 500));
      if (error) { setErr(error.message); setBusy(false); return; }
    }
    setBusy(false);
    toast(t.importedN(studs.length));
    onDone();
  }

  const width = rows ? Math.max(...rows.slice(0, 30).map((r) => r.length), 1) : 0;
  const colLabel = (i) => (header && rows?.[0]?.[i] ? rows[0][i] : `${String.fromCharCode(65 + (i % 26))}`);
  const colSelect = (k, label) => (
    <label className="f" key={k}>{label}
      <select value={cols[k]} onChange={(e) => setCols((c) => ({ ...c, [k]: Number(e.target.value) }))}>
        <option value={-1}>{t.noCol}</option>
        {Array.from({ length: width }, (_, i) => <option key={i} value={i}>{colLabel(i)}</option>)}
      </select>
    </label>
  );

  return (
    <Modal title={t.importTitle} onClose={onClose}>
      <ol className="steps">
        <li className={rows ? "done" : "on"}><span>{rows ? <Icon name="check" size={14} /> : 1}</span>{t.stepFile}</li>
        <li className={rows ? "on" : ""}><span>2</span>{t.stepColumns}</li>
        <li><span>3</span>{t.stepImport}</li>
      </ol>
      {!rows && (
        <>
          <div className="imp-art"><Illustration name="sheet" height={104} /></div>
          <p className="lbl" style={{ marginTop: 0, textAlign: "center" }}>{t.importHint}</p>
          <label className="filepick">
            <Icon name="upload" size={22} /><span>{t.chooseFile}</span>
            <input type="file" accept=".xlsx,.csv,.txt,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={onFile} />
          </label>
          <label className="f" htmlFor="ip">{t.orPaste}</label>
          <textarea id="ip" rows={5} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={"Benali Yacine\t0550 12 34 56\t3AS\tMaths"} dir="auto" />
          <div className="btns"><button type="button" disabled={!paste.trim()} onClick={() => load(parseDelimited(paste).filter((r) => r.some(Boolean)))}><Icon name="check" size={18} />{t.readPasted}</button></div>
        </>
      )}
      {rows && cols && (
        <>
          <label className="chkline"><input type="checkbox" checked={header} onChange={(e) => setHeader(e.target.checked)} />{t.firstRowHeader}</label>
          <div className="colgrid">
            {colSelect("name", t.colName)}
            {colSelect("first", t.colFirst)}
            {colSelect("phone", t.colPhone)}
            {colSelect("level", t.colLevel)}
            {colSelect("group", t.colGroup)}
            <label className="f">{t.defaultLevel}
              <select value={level} onChange={(e) => setLevel(e.target.value)}>{t.levels.map((l, i) => <option key={i} value={i}>{l}</option>)}</select>
            </label>
            {cols.group >= 0 && <label className="f">{t.billFrom}<input type="month" value={startMonth} max={currentMonth()} onChange={(e) => setStartMonth(e.target.value)} /></label>}
          </div>
          {plan && (
            <div className="preview">
              <div className="chips">
                <span className="tag paid"><Icon name="students" />{t.previewN(plan.out.length)}</span>
                {!!plan.skipped && <span className="tag">{t.skipN(plan.skipped)}</span>}
                {plan.missing.map((m) => <span key={m} className="tag due"><Icon name="alert" />{t.groupNotFound(m)}</span>)}
              </div>
              <table className="mini">
                <thead><tr><th>{t.colName}</th><th>{t.colPhone}</th><th>{t.colLevel}</th><th>{t.colGroup}</th></tr></thead>
                <tbody>
                  {plan.out.slice(0, 8).map((p, i) => (
                    <tr key={i}><td>{p.name}</td><td dir="ltr">{p.phone}</td><td>{t.levels[p.level]}</td><td>{p.gids.map((g) => groups.find((x) => x.id === g)?.subject).join(", ")}</td></tr>
                  ))}
                </tbody>
              </table>
              {plan.out.length > 8 && <p className="lbl">{t.moreRows(plan.out.length - 8)}</p>}
            </div>
          )}
          {err && <p className="err errbox"><Icon name="alert" size={18} /><span>{err}</span></p>}
          <div className="btns">
            <button className="pri" disabled={busy || !plan?.out.length} onClick={run}><Icon name="upload" size={18} />{t.importN(plan?.out.length || 0)}</button>
            <button type="button" onClick={() => setRows(null)}>{t.cancel}</button>
          </div>
        </>
      )}
      {!rows && err && <p className="err errbox"><Icon name="alert" size={18} /><span>{err}</span></p>}
    </Modal>
  );
}
