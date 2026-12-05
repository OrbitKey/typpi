"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { isLocale, translate, type Locale, type MessageKey } from "@/lib/i18n";
import { detectLanguage } from "@/lib/languages";
import { loadProfile } from "@/lib/profile";

/**
 * The interface + guide language (Hana's translations, hints and menus).
 *
 * Order of truth:
 * 1. the signed-in learner's profile language,
 * 2. a language the learner picked on this device (localStorage "typpi.locale"),
 * 3. a guess from the browser (navigator.languages) – not confirmed yet.
 *
 * `confirmed` is false only for a browser guess. The lesson shows a small notice
 * ("Hana will guide you in … · Change") until the learner changes or dismisses it.
 * This replaces the old onboarding language step.
 */
type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  /** Browser guess – pinned to the top of the language picker */
  detected: string;
  /** false while the locale is only a browser guess */
  confirmed: boolean;
  /** Keep the current locale (dismiss the notice) */
  confirm: () => void;
  /** true once storage / browser were read (avoids a flash of English UI) */
  ready: boolean;
  t: (key: MessageKey, vars?: Record<string, string>) => string;
};

const STORAGE_KEY = "typpi.locale";

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [detected, setDetected] = useState("en");
  const [confirmed, setConfirmed] = useState(true);
  const [ready, setReady] = useState(false);
  const pinned = useRef(false);

  const store = (next: Locale) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // storage unavailable
    }
  };

  const setLocale = useCallback((next: Locale) => {
    pinned.current = true;
    setLocaleState(next);
    setConfirmed(true);
    store(next);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const guess = detectLanguage();
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {
      // storage unavailable
    }
    const fromStore = stored && isLocale(stored) ? stored : null;
    const fromGuess = isLocale(guess) ? guess : "en";

    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from browser-only APIs */
    setDetected(guess);
    // Wait for the profile before painting, so a signed-in English
    // account does not flash the browser language first.
    loadProfile()
      .then((result) => {
        if (cancelled || pinned.current) return;
        const fromProfile = result?.profile.language;
        if (fromProfile && isLocale(fromProfile)) {
          setLocaleState(fromProfile);
          setConfirmed(true);
          return;
        }
        if (fromStore) {
          setLocaleState(fromStore);
          setConfirmed(true);
        } else {
          setLocaleState(fromGuess);
          setConfirmed(false);
        }
      })
      .catch(() => {
        if (cancelled || pinned.current) return;
        if (fromStore) {
          setLocaleState(fromStore);
          setConfirmed(true);
        } else {
          setLocaleState(fromGuess);
          setConfirmed(false);
        }
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    /* eslint-enable react-hooks/set-state-in-effect */

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ur" ? "rtl" : "ltr";
  }, [locale]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale,
      detected,
      confirmed,
      confirm: () => {
        setConfirmed(true);
        store(locale);
      },
      ready,
      t: (key, vars) => translate(locale, key, vars),
    }),
    [locale, setLocale, detected, confirmed, ready]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used inside <LocaleProvider>");
  return ctx;
}
