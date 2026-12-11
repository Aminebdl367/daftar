"use client";
import { useI18n } from "@/lib/i18n";
import Icon from "./Icon";

export default function LangSwitch({ className = "" }) {
  const { lang, setLang } = useI18n();
  return (
    <button type="button" className={className} lang={lang === "ar" ? "fr" : "ar"} onClick={() => setLang(lang === "ar" ? "fr" : "ar")}>
      <Icon name="globe" size={18} />{lang === "ar" ? "Français" : "العربية"}
    </button>
  );
}
