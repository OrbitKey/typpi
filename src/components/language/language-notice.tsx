"use client";

import { X } from "lucide-react";
import { useState } from "react";

import { Avatar } from "@/components/chat/avatar";
import { useLocale } from "@/components/i18n/locale-provider";
import { LanguageDialog } from "@/components/language/language-button";
import { track } from "@/lib/analytics";
import { characters } from "@/lib/characters";
import { languageLabel } from "@/lib/languages";

/**
 * First-visit notice under the lesson header, shown while the language is only a
 * browser guess: "Hana will guide you in English · from your browser settings  [Change] [×]".
 * Picking a language or closing the notice confirms it.
 */
export function LanguageNotice() {
  const { locale, confirmed, ready, confirm, t } = useLocale();
  const [open, setOpen] = useState(false);

  if (!ready) return null;
  // Keep the dialog mounted after the notice hides (picking a language confirms it).
  const dialog = <LanguageDialog open={open} onOpenChange={setOpen} />;
  if (confirmed) return dialog;

  // The language name can sit anywhere in the sentence, e.g. "Hana 会用{language}引导你".
  const [before, after = ""] = t("langGuideIn").split("{language}");

  return (
    <div
      role="status"
      className="flex items-center gap-2.5 border-b border-bubble-guide-line bg-bubble-guide/60 px-4 py-2 md:justify-center md:px-8 md:py-2.5"
    >
      <Avatar src={characters.hana.avatar} alt="" size={24} className="max-md:hidden" />
      <p className="min-w-0 flex-1 text-[13px] leading-5 text-text-primary md:flex-none md:text-sm">
        {before}
        <span className="font-semibold">{languageLabel(locale)}</span>
        {after}
        <span className="text-text-secondary max-md:hidden"> · {t("langFromBrowser")}</span>
      </p>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="shrink-0 rounded-[10px] border border-line bg-white px-3 py-1 font-display text-xs font-semibold text-text-primary outline-none hover:bg-surface-page focus-visible:ring-2 focus-visible:ring-ring"
      >
        {t("langChange")}
      </button>
      <button
        type="button"
        onClick={() => {
          track("language_notice_dismissed");
          confirm();
        }}
        aria-label={t("hide")}
        className="flex size-7 shrink-0 items-center justify-center rounded-full text-text-secondary outline-none hover:bg-white focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="size-4" aria-hidden />
      </button>
      {dialog}
    </div>
  );
}
