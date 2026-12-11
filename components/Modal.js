"use client";
import { useEffect } from "react";
import Icon from "./Icon";
import { useI18n } from "@/lib/i18n";

export default function Modal({ title, onClose, children }) {
  const { t } = useI18n();
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="mhead">
          {title && <h3>{title}</h3>}
          <button type="button" aria-label={t.close} onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
