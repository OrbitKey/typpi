"use client";

import { ChevronDown, Globe } from "lucide-react";
import { useState } from "react";

import { useLocale } from "@/components/i18n/locale-provider";
import { LanguagePicker } from "@/components/language/language-picker";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { track } from "@/lib/analytics";
import { isLocale } from "@/lib/i18n";
import { languageLabel } from "@/lib/languages";
import { loadProfile } from "@/lib/profile";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

/**
 * Change the locale and, for a signed-in learner, save it to the profile.
 * Resolves false (and switches back) if the profile couldn't be saved.
 */
export function useChangeLanguage() {
  const { locale, setLocale } = useLocale();
  return async (code: string) => {
    if (!isLocale(code)) return false;
    const previous = locale;
    setLocale(code);
    const result = await loadProfile();
    if (!result) {
      track("language_changed", { from: previous, to: code });
      return true;
    }
    const { error } = await createClient().from("profiles").update({ language: code }).eq("id", result.userId);
    if (error) {
      setLocale(previous);
      return false;
    }
    track("language_changed", { from: previous, to: code });
    return true;
  };
}

/**
 * "🌐 English ▾" in the lesson header (replaces the onboarding language step).
 * `compact` = globe icon only (mobile header).
 */
export function LanguageButton({ compact = false, className }: { compact?: boolean; className?: string }) {
  const { locale, ready, t } = useLocale();
  const [open, setOpen] = useState(false);
  const label = languageLabel(locale);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${t("languageTitle")}: ${label}. ${t("langChange")}`}
        className={cn(
          "flex shrink-0 items-center justify-center gap-1.5 rounded-[12px] border border-slate-200 font-display text-[13px] font-semibold text-text-secondary outline-none hover:bg-surface-page focus-visible:ring-2 focus-visible:ring-ring",
          compact ? "size-9" : "h-9 px-3",
          !ready && "invisible",
          className
        )}
      >
        <Globe className="size-4" aria-hidden />
        {!compact && (
          <>
            <span className="max-w-[120px] truncate">{label}</span>
            <ChevronDown className="size-3.5" aria-hidden />
          </>
        )}
      </button>
      <LanguageDialog open={open} onOpenChange={setOpen} />
    </>
  );
}

export function LanguageDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { locale, detected, t } = useLocale();
  const change = useChangeLanguage();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[480px]">
        <div className="flex flex-col gap-1 pr-10">
          <DialogTitle className="font-display text-lg font-bold text-text-primary">{t("onbWhichLanguage")}</DialogTitle>
          <DialogDescription className="text-sm text-text-secondary">{t("languageDescription")}</DialogDescription>
        </div>
        <LanguagePicker
          label={t("onbWhichLanguage")}
          value={locale}
          detected={detected}
          onChange={(code) => void change(code)}
          onSubmit={() => onOpenChange(false)}
          compact
        />
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="h-11 rounded-[12px] bg-brand-primary font-display text-sm font-semibold text-white outline-none hover:bg-brand-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {t("continue")}
        </button>
      </DialogContent>
    </Dialog>
  );
}
