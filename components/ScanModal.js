"use client";
import { useEffect, useRef, useState } from "react";
import Modal from "./Modal";
import Icon from "./Icon";
import Illustration from "./Illustration";
import { useI18n } from "@/lib/i18n";
import { cardCode } from "@/lib/utils";

// Reads student cards with the phone camera (BarcodeDetector, in Chrome on Android) and marks each
// scanned student present. Phones without it can type the 8-character code printed under the QR.
// `students` are the students of the group on screen; `others` all students, to name a wrong-group card.
export default function ScanModal({ students, others, onScan, onFinish, onClose }) {
  const { t } = useI18n();
  const video = useRef(null);
  const [supported, setSupported] = useState(true);
  const [msg, setMsg] = useState("");
  const [seen, setSeen] = useState([]);
  const [code, setCode] = useState("");
  const seenRef = useRef(new Set());

  function handle(raw) {
    const m = String(raw || "").match(/\/p\/([0-9a-f]{32})/i);
    const tok = m ? m[1].toLowerCase() : null;
    const typed = !tok && /^[0-9a-f]{8}$/i.test(String(raw).trim()) ? String(raw).trim().toLowerCase() : null;
    const match = (s) => s.parent_token && (tok ? s.parent_token === tok : typed && s.parent_token.startsWith(typed));
    if (!tok && !typed) { setMsg(t.unknownCard); return; }
    const s = students.find(match);
    if (!s) { const o = others.find(match); setMsg(o ? t.notInGroup(o.name) : t.unknownCard); return; }
    if (seenRef.current.has(s.id)) return;
    seenRef.current.add(s.id);
    setSeen((x) => [s, ...x]);
    setMsg("");
    onScan(s.id);
    try { navigator.vibrate?.(80); } catch {}
  }

  useEffect(() => {
    let stream, timer, alive = true;
    (async () => {
      if (!("BarcodeDetector" in window) || !navigator.mediaDevices?.getUserMedia) { setSupported(false); return; }
      try {
        const det = new window.BarcodeDetector({ formats: ["qr_code"] });
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        if (!alive) { stream.getTracks().forEach((x) => x.stop()); return; }
        video.current.srcObject = stream;
        await video.current.play();
        const tick = async () => {
          if (!alive) return;
          try { (await det.detect(video.current)).forEach((c) => handle(c.rawValue)); } catch {}
          timer = setTimeout(tick, 350);
        };
        tick();
      } catch { setSupported(false); }
    })();
    return () => { alive = false; clearTimeout(timer); stream?.getTracks().forEach((x) => x.stop()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Modal title={t.scanCards} onClose={onClose}>
      {supported ? (
        <>
          <p className="lbl" style={{ marginTop: 0 }}>{t.scanHint}</p>
          <div className="scanbox">
            <video ref={video} className="scanview" playsInline muted />
            <span className="finder" aria-hidden="true"><i /></span>
            <span className="scancount"><Icon name="check" size={16} />{seen.length}</span>
          </div>
        </>
      ) : (
        <div className="emptybox compact"><Illustration name="idcard" height={96} /><p className="lbl">{t.noCamera}</p></div>
      )}
      <form className="codeline" onSubmit={(e) => { e.preventDefault(); handle(code); setCode(""); }}>
        <input dir="ltr" aria-label={t.cardCode} placeholder={cardCode("a1b2c3d4")} value={code} maxLength={8} autoCapitalize="characters" onChange={(e) => setCode(e.target.value.replace(/[^0-9a-f]/gi, ""))} />
        <button type="submit" disabled={code.length !== 8}><Icon name="check" size={18} />{t.typeCode}</button>
      </form>
      {msg && <p className="err errbox"><Icon name="alert" size={18} /><span>{msg}</span></p>}
      <p><b>{t.scannedN(seen.length)}</b></p>
      <div className="chips">{seen.map((s) => <span key={s.id} className="tag paid"><Icon name="check" />{s.name}</span>)}</div>
      <div className="btns">
        <button className="pri" disabled={!seen.length} onClick={() => onFinish(seenRef.current)}><Icon name="check" size={18} />{t.finishScan}</button>
        <button type="button" onClick={onClose}>{t.close}</button>
      </div>
    </Modal>
  );
}
