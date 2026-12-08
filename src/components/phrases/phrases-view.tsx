"use client";

import { ArrowRight, Inbox, Search, UserRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { AppRail } from "@/components/app/app-rail";
import { Avatar } from "@/components/chat/avatar";
import { useLocale } from "@/components/i18n/locale-provider";
import { RubyText } from "@/components/lesson/messages";
import { normalise } from "@/lib/languages";
import { lessonPhraseCatalog } from "@/lib/phrases";
import { loadProfile } from "@/lib/profile";
import { loadLessonProgress } from "@/lib/progress";
import { loadSavedPhraseIds } from "@/lib/saved-phrases";
import { cn } from "@/lib/utils";

/** D-PHR-01 · Phrases and D-PHR-02 · Phrases (Empty) */
export function PhrasesView({ empty = false }: { empty?: boolean }) {
  const { t } = useLocale();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [groups, setGroups] = useState<ReturnType<typeof lessonPhraseCatalog>>(
    [],
  );
  const [ready, setReady] = useState(empty);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadProfile().then((result) => {
      if (!cancelled && result) setAvatarUrl(result.profile.avatar_url);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (empty) return;

    let cancelled = false;

    Promise.all([loadLessonProgress(), loadSavedPhraseIds()]).then(
      ([rows, savedIds]) => {
        if (cancelled) return;

        const done = new Set(rows.map((row) => row.lesson_id));
        const saved = new Set(savedIds);

        setGroups(
          lessonPhraseCatalog().flatMap((group) => {
            if (group.lessonId && done.has(group.lessonId)) return [group];

            const phrases = group.phrases.filter((phrase) =>
              saved.has(phrase.id),
            );

            return phrases.length > 0 ? [{ ...group, phrases }] : [];
          }),
        );

        setReady(true);
      },
    );

    return () => {
      cancelled = true;
    };
  }, [empty]);
  const total = groups.reduce((n, g) => n + g.phrases.length, 0);
  const sections = [
    "All",
    ...new Set(groups.flatMap((g) => g.phrases.map((p) => p.section))),
  ];

  const filtered = groups
    .map((g) => ({
      ...g,
      phrases: g.phrases.filter((p) => {
        if (filter !== "All" && p.section !== filter) return false;
        const q = normalise(query);
        if (!q) return true;
        const ja = p.ja.map((s) => s.text + (s.ruby ?? "")).join("");
        return normalise(p.en).includes(q) || ja.includes(query.trim());
      }),
    }))
    .filter((g) => g.phrases.length > 0);

  const subtitle = !ready
    ? "Loading phrases"
    : total === 0
      ? "0 phrases"
      : `${total} phrases from the lessons you have completed`;

  return (
    <div className="flex min-h-dvh bg-surface-page md:min-h-screen md:bg-white">
      <AppRail active="phrases" mobileNav />
      <main className="min-w-0 flex-1 overflow-y-auto pb-24 md:pb-0">
        <div className="mx-auto flex w-full max-w-[880px] flex-col gap-5 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-8 md:gap-6 md:px-8 md:py-8">
          <header className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="flex items-center gap-2 font-display text-[22px] leading-7 font-bold text-text-primary md:text-2xl md:leading-8 md:font-semibold">
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full bg-action-accent md:hidden"
                />
                {t("phrasesTitle")}
              </h1>
              <p className="pt-0.5 text-sm leading-5 text-text-secondary">
                {subtitle}
              </p>
            </div>
            <Link
              href="/settings"
              aria-label={t("profile")}
              className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-primary text-white outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
            >
              {avatarUrl ? (
                <Avatar src={avatarUrl} alt="" size={32} />
              ) : (
                <UserRound className="size-4" aria-hidden />
              )}
            </Link>
          </header>

          {!ready ? null : total === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 px-2 py-16 text-center md:min-h-[560px]">
              <Inbox
                className="size-9 text-icon-default"
                strokeWidth={1.5}
                aria-hidden
              />
              <h2 className="pt-3 font-display text-lg font-semibold text-text-primary">
                No phrases yet
              </h2>
              <p className="max-w-sm text-sm text-text-secondary">
                Finish a lesson and the phrases you studied will appear here.
              </p>
              <Link
                href="/pathway"
                className="mt-4 flex h-12 w-full items-center justify-center gap-1.5 rounded-[14px] bg-brand-primary font-display text-[15px] font-medium text-white outline-none hover:bg-brand-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:h-14 md:w-auto md:px-14"
              >
                {t("goToPathway")}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-3">
                <label className="flex h-12 items-center gap-2.5 rounded-[12px] border border-line bg-white px-4 focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/20">
                  <Search className="size-4 text-icon-default" aria-hidden />
                  <span className="sr-only">{t("searchPhrases")}</span>
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t("searchPhrases")}
                    className="w-full bg-transparent text-[15px] outline-none placeholder:text-text-secondary"
                  />
                </label>
                <div
                  role="group"
                  aria-label="Filter by section"
                  className="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0"
                >
                  {sections.map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={filter === s}
                      onClick={() => setFilter(s)}
                      className={cn(
                        "h-9 shrink-0 rounded-full border px-4 font-display text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        filter === s
                          ? "border-brand-primary bg-brand-primary text-white"
                          : "border-line bg-white text-text-primary hover:bg-surface-page",
                      )}
                    >
                      {s === "All" ? t("all") : s}
                    </button>
                  ))}
                </div>
              </div>

              <p aria-live="polite" className="sr-only">
                {filtered.reduce((n, g) => n + g.phrases.length, 0)} phrases
              </p>

              {filtered.length === 0 && (
                <p className="py-12 text-center text-sm text-text-secondary">
                  No phrases match “{query}”.
                </p>
              )}

              {filtered.map((g) => (
                <section
                  key={g.title}
                  aria-labelledby={`g-${g.title}`}
                  className="flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <h2
                      id={`g-${g.title}`}
                      className="font-display text-base font-semibold text-text-primary"
                    >
                      {g.title}
                    </h2>
                    <span className="text-sm text-text-secondary">
                      {g.meta ? `${g.meta} · ` : ""}
                      {g.phrases.length}{" "}
                      {g.phrases.length === 1 ? "phrase" : "phrases"}
                    </span>
                  </div>
                  <ul className="divide-y divide-line overflow-hidden rounded-[20px] border border-line bg-white">
                    {g.phrases.map((p) => (
                      <li
                        key={p.id}
                        className="flex min-w-0 flex-col gap-1 px-4 py-3.5 md:px-5 md:py-4"
                      >
                        <RubyText lines={[p.ja]} furigana />
                        <p className="text-sm leading-5 text-text-secondary">
                          {p.en}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
