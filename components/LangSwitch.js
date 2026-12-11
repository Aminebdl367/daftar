"use client";
import { useI18n } from "@/lib/i18n";

export default function LangSwitch({ className = "" }) {
  const { lang, setLang } = useI18n();
  return (
    <button type="button" className={className} onClick={() => setLang(lang === "ar" ? "fr" : "ar")}>
      {lang === "ar" ? "Français" : "العربية"}
    </button>
  );
}
