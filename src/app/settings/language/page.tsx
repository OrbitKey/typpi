"use client";

import { Check } from "lucide-react";
import { useState } from "react";

import { useLocale } from "@/components/i18n/locale-provider";
import { useChangeLanguage } from "@/components/language/language-button";
import { LanguagePicker } from "@/components/language/language-picker";
import { SettingsPage } from "@/components/settings/settings-nav";

/** D-SET-03 · Language & learning — same picker and value as the lesson header. */
export default function LanguageSettings() {
  const { locale, detected, t } = useLocale();
  const changeLanguage = useChangeLanguage();
  const [toast, setToast] = useState(false);

  const change = async (code: string) => {
    if (!(await changeLanguage(code))) return;
    setToast(true);
    window.setTimeout(() => setToast(false), 2000);
  };

  return (
    <SettingsPage
      title={t("languageTitle")}
      description={t("languageDescription")}
      width={640}
      back
    >
      <LanguagePicker label={t("languageTitle")} value={locale} detected={detected} onChange={change} compact />
      <div aria-live="polite" className="flex h-[34px] justify-center">
        {toast && (
          <span className="flex items-center gap-1.5 rounded-full border border-success/25 bg-success-tint px-4 py-1.5 font-display text-sm font-medium text-success">
            <Check className="size-4" aria-hidden />
            {t("saved")}
          </span>
        )}
      </div>
    </SettingsPage>
  );
}
