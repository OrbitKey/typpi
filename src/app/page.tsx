"use client";

import {
  ArrowRight,
  Building2,
  Check,
  Keyboard,
  Languages,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

import { Logo } from "@/components/brand/logo";
import { Avatar } from "@/components/chat/avatar";
import { useLocale } from "@/components/i18n/locale-provider";
import { track } from "@/lib/analytics";
import { characters, type CharacterId } from "@/lib/characters";
import type { MessageKey } from "@/lib/i18n";
import { languages } from "@/lib/languages";
import { plans } from "@/lib/plans";
import { cn } from "@/lib/utils";

/**
 * Landing page (/). The main button drops people straight into the first
 * lesson – no signup, no onboarding. The guide language is guessed from the
 * browser inside LocaleProvider.
 *
 * TODO(copy): final wording, real testimonials once we have them.
 * TODO(backend): CONTACT_EMAIL for the "For companies" form.
 */
const START = "/lesson";
const CONTACT_EMAIL = "keiblokhin@gmail.com"; // TODO: replace with the real address

const sections: {
  titleKey: MessageKey;
  character: CharacterId;
  whoKey: MessageKey;
  lessonKeys: MessageKey[];
  free?: boolean;
}[] = [
  {
    titleKey: "pathFriends",
    character: "renFriend",
    whoKey: "landWhoFriends",
    lessonKeys: ["landLessonMakingPlans", "lesRunning", "landLessonInviting"],
    free: true,
  },
  {
    titleKey: "pathPartTime",
    character: "daichi",
    whoKey: "landWhoPartTime",
    lessonKeys: [
      "landLessonAskingJob",
      "landLessonBookingInterview",
      "landLessonFirstShift",
    ],
  },
  {
    titleKey: "pathWork",
    character: "yuki",
    whoKey: "landWhoWork",
    lessonKeys: ["lesRunning", "lesDayOff", "lesSick"],
  },
  {
    titleKey: "secHome",
    character: "keiko",
    whoKey: "landWhoHome",
    lessonKeys: [
      "landLessonMovingIn",
      "landLessonBrokenTap",
      "landLessonPayingRent",
    ],
  },
  {
    titleKey: "secHealth",
    character: "drMori",
    whoKey: "landWhoHealth",
    lessonKeys: [
      "landLessonBookingVisit",
      "landLessonSymptoms",
      "landLessonMedicine",
    ],
  },
];

function CtaButton({
  className,
  label,
  button,
}: {
  className?: string;
  label: string;
  button: string;
}) {
  return (
    <Link
      href={START}
      onClick={() => track("cta_click", { button })}
      className={cn(
        "inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-brand-primary px-7 font-display text-base font-semibold text-white shadow-cta outline-none transition-colors hover:bg-brand-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className,
      )}
    >
      {label}
      <ArrowRight className="size-5" aria-hidden />
    </Link>
  );
}

/* Static preview of the lesson screen for the hero. */
function ChatPreview({
  t,
}: {
  t: (key: MessageKey, vars?: Record<string, string>) => string;
}) {
  const yuki = characters.yuki;
  return (
    <div
      aria-hidden
      className="relative w-full max-w-[460px] rounded-[28px] border border-line bg-white p-5 shadow-2xl"
    >
      <div className="flex items-center gap-3 border-b border-line-soft pb-4">
        <Avatar src={yuki.avatar} size={40} />
        <div>
          <p className="font-display text-[15px] font-bold text-text-primary">
            {yuki.name}
          </p>
          <p className="text-xs text-text-secondary">{t("landPreviewRole")}</p>
        </div>
        <span className="ml-auto rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-1 font-display text-xs font-semibold text-amber-900">
          {t("landPreviewXp")}
        </span>
      </div>

      <div className="flex flex-col gap-4 pt-4">
        <div className="flex items-end gap-2">
          <Avatar src={yuki.avatar} size={28} />
          <div className="rounded-2xl rounded-bl-[4px] bg-bubble-guide px-4 py-3">
            <p lang="ja" className="font-jp text-[17px] leading-8 text-ink">
              <ruby>
                今日<rt className="text-[10px] text-text-secondary">きょう</rt>
              </ruby>
              は
              <ruby>
                何時<rt className="text-[10px] text-text-secondary">なんじ</rt>
              </ruby>
              に
              <ruby>
                来<rt className="text-[10px] text-text-secondary">き</rt>
              </ruby>
              ますか？
            </p>
            <p className="text-xs text-text-secondary">
              {t("landPreviewTranslation")}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface-page px-4 py-3">
          <p className="font-display text-[13px] font-semibold text-text-primary">
            {t("landPreviewTask")}
          </p>
          <p className="pt-1 font-mono text-sm text-text-secondary">
            o · ku · re · ma · su
          </p>
        </div>

        <div className="ml-auto flex flex-col items-end gap-2">
          <div className="flex gap-2">
            {[
              { k: "遅れます", m: t("landPreviewChoiceLate"), ok: true },
              { k: "送れます", m: t("landPreviewChoiceSend") },
              { k: "後れます", m: t("landPreviewChoiceBehind") },
            ].map((o) => (
              <span
                key={o.k}
                className={cn(
                  "flex flex-col items-center rounded-xl border px-3 py-2",
                  o.ok
                    ? "border-[1.5px] border-brand-primary bg-surface-tint"
                    : "border-line bg-white",
                )}
              >
                <span lang="ja" className="font-jp text-base text-text-primary">
                  {o.k}
                </span>
                <span className="text-[10px] text-text-secondary">{o.m}</span>
              </span>
            ))}
          </div>
          <div className="rounded-2xl rounded-br-[4px] bg-surface-tint px-4 py-2.5">
            <p lang="ja" className="font-jp text-[17px] text-ink">
              10分遅れます。
            </p>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-5 hidden items-center gap-2 rounded-2xl border border-bubble-guide-line bg-white px-3 py-2 shadow-lg sm:flex">
        <Avatar src={characters.hana.avatar} size={28} />
        <p className="text-xs text-text-primary">
          <span className="font-semibold">Hana:</span>{" "}
          {t("landPreviewHint", { keys: "nn" })}
        </p>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { t, ready } = useLocale();
  useEffect(() => {
    if (ready) track("landing_view");
  }, [ready]);
  if (!ready) return null;
  const faqs: { q: MessageKey; a: MessageKey }[] = [
    { q: "landFaq1Q", a: "landFaq1A" },
    { q: "landFaq2Q", a: "landFaq2A" },
    { q: "landFaq3Q", a: "landFaq3A" },
    { q: "landFaq4Q", a: "landFaq4A" },
    { q: "landFaq5Q", a: "landFaq5A" },
  ];
  const howSteps: {
    icon: typeof MessageCircle;
    title: MessageKey;
    body: MessageKey;
  }[] = [
    { icon: MessageCircle, title: "landHow1Title", body: "landHow1Body" },
    { icon: Keyboard, title: "landHow2Title", body: "landHow2Body" },
    { icon: Check, title: "landHow3Title", body: "landHow3Body" },
  ];
  const planFeatureKeys: Record<string, MessageKey[]> = {
    free: [],
    individual: ["planAllLessons", "planMistake", "planProgress"],
    premium: ["planEverything", "planExtra"],
  };

  return (
    <div className="min-h-screen bg-white text-text-primary">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-line-soft bg-white/90 backdrop-blur-[12px]">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-5">
          <Link
            href="/"
            aria-label={t("landHomeAria")}
            className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Logo size="small" />
          </Link>
          <nav
            aria-label={t("landNavAria")}
            className="hidden items-center gap-7 font-display text-sm font-medium text-text-secondary md:flex"
          >
            <a href="#how" className="hover:text-text-primary">
              {t("landNavHow")}
            </a>
            <a href="#course" className="hover:text-text-primary">
              {t("landNavCourse")}
            </a>
            <a href="#pricing" className="hover:text-text-primary">
              {t("landNavPricing")}
            </a>
            <a href="#companies" className="hover:text-text-primary">
              {t("landNavCompanies")}
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/signup?login=1"
              className="rounded-[12px] px-3 py-2 font-display text-sm font-semibold text-text-secondary outline-none hover:text-text-primary focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t("signLogIn")}
            </Link>
            <Link
              href={START}
              onClick={() => track("cta_click", { button: "header_try_free" })}
              className="rounded-[12px] bg-brand-primary px-4 py-2 font-display text-sm font-semibold text-white outline-none hover:bg-brand-primary/90 focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t("landTryFree")}
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="bg-surface-page">
          <div className="mx-auto grid max-w-[1120px] items-center gap-12 px-5 py-16 md:grid-cols-[1.1fr_1fr] md:py-24">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 font-display text-xs font-semibold text-text-secondary">
                <Sparkles className="size-3.5 text-action-accent" aria-hidden />
                {t("landBadge")}
              </p>
              <h1 className="pt-5 font-display text-[40px] leading-[1.1] font-bold tracking-[-0.8px] md:text-[56px]">
                {t("landHeroBefore")}{" "}
                <span className="text-text-accent">{t("landHeroAccent")}</span>.
              </h1>
              <p className="max-w-[520px] pt-5 text-lg leading-[1.6] text-text-secondary">
                {t("landHeroBody")}
              </p>
              <div className="flex flex-col items-start gap-3 pt-8 sm:flex-row sm:items-center">
                <CtaButton label={t("landCta")} button="hero" />
                <span className="text-sm text-text-secondary">
                  {t("landNoSignup")}
                </span>
              </div>
            </div>
            <div className="flex justify-center md:justify-end">
              <ChatPreview t={t} />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-16">
          <div className="mx-auto max-w-[1120px] px-5 py-20">
            <h2 className="font-display text-3xl font-bold tracking-[-0.4px]">
              {t("landHowTitle")}
            </h2>
            <p className="max-w-[560px] pt-3 text-text-secondary">
              {t("landHowBody")}
            </p>
            <div className="grid gap-5 pt-10 md:grid-cols-3">
              {howSteps.map(({ icon: Icon, title, body }, i) => (
                <div
                  key={title}
                  className="rounded-[20px] border border-line p-6"
                >
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-surface-tint">
                    <Icon className="size-5 text-text-primary" aria-hidden />
                  </span>
                  <h3 className="pt-5 font-display text-lg font-bold">
                    <span className="text-text-secondary">{i + 1}. </span>
                    {t(title)}
                  </h3>
                  <p className="pt-2 text-[15px] leading-[1.6] text-text-secondary">
                    {t(body)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Course */}
        <section id="course" className="scroll-mt-16 bg-surface-page">
          <div className="mx-auto max-w-[1120px] px-5 py-20">
            <h2 className="font-display text-3xl font-bold tracking-[-0.4px]">
              {t("landCourseTitle")}
            </h2>
            <p className="max-w-[600px] pt-3 text-text-secondary">
              {t("landCourseBody")}
            </p>
            <ol className="grid gap-4 pt-10 sm:grid-cols-2 lg:grid-cols-5">
              {sections.map((s, i) => {
                const c = characters[s.character];
                return (
                  <li
                    key={s.titleKey}
                    className="flex flex-col rounded-[20px] border border-line bg-white p-5"
                  >
                    <div className="flex items-center justify-between">
                      <Avatar src={c.avatar} alt={c.name} size={44} />
                      {s.free ? (
                        <span className="rounded-full bg-success-tint px-2 py-0.5 font-display text-[11px] font-bold text-success">
                          {t("landFreeBadge")}
                        </span>
                      ) : (
                        <span className="font-display text-xs font-semibold text-text-secondary">
                          {i + 1}
                        </span>
                      )}
                    </div>
                    <h3 className="pt-4 font-display text-base font-bold">
                      {t(s.titleKey)}
                    </h3>
                    <p className="pt-0.5 text-xs text-text-secondary">
                      {t(s.whoKey)}
                    </p>
                    <ul className="flex flex-col gap-1.5 pt-4 text-sm text-text-primary">
                      {s.lessonKeys.map((key) => (
                        <li key={key} className="flex items-start gap-1.5">
                          <span
                            aria-hidden
                            className="mt-[7px] size-1.5 shrink-0 rounded-full bg-action-accent"
                          />
                          {t(key)}
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Languages */}
        <section>
          <div className="mx-auto max-w-[1120px] px-5 py-20">
            <div className="flex items-start gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-bubble-guide">
                <Languages className="size-5 text-text-primary" aria-hidden />
              </span>
              <div>
                <h2 className="font-display text-3xl font-bold tracking-[-0.4px]">
                  {t("landLangTitle")}
                </h2>
                <p className="max-w-[600px] pt-3 text-text-secondary">
                  {t("landLangBody", { count: String(languages.length) })}
                </p>
              </div>
            </div>
            <ul className="flex flex-wrap gap-2 pt-8">
              {languages.map((l) => (
                <li
                  key={l.code}
                  dir={l.dir}
                  className="rounded-full border border-line px-3.5 py-1.5 text-sm text-text-primary"
                >
                  {l.native}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-16 bg-surface-page">
          <div className="mx-auto max-w-[1120px] px-5 py-20">
            <h2 className="font-display text-3xl font-bold tracking-[-0.4px]">
              {t("landPricingTitle")}
            </h2>
            <p className="pt-3 text-text-secondary">{t("landPricingBody")}</p>
            <div className="grid gap-5 pt-10 md:grid-cols-3">
              {plans.map((p) => (
                <div
                  key={p.id}
                  className={cn(
                    "flex flex-col rounded-[20px] border bg-white p-6",
                    p.highlighted
                      ? "border-[1.5px] border-brand-primary shadow-lg"
                      : "border-line",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold">
                      {p.id === "free"
                        ? t("planFreeName")
                        : p.id === "individual"
                          ? t("individual")
                          : t("premium")}
                    </h3>
                    {p.highlighted && (
                      <span className="rounded-full bg-action-accent/15 px-2 py-0.5 font-display text-[11px] font-bold text-brand-secondary-text">
                        {t("landPopular")}
                      </span>
                    )}
                  </div>
                  <p className="pt-3 font-display">
                    <span className="text-4xl font-bold">{p.price}</span>
                    {p.period && (
                      <span className="text-sm text-text-secondary">
                        {" "}
                        {t("planPerMonth")}
                      </span>
                    )}
                  </p>
                  <ul className="flex flex-1 flex-col gap-2 pt-5 text-sm">
                    {p.id === "free" && (
                      <li className="flex items-center gap-2">
                        <Check className="size-4 text-success" aria-hidden />
                        {t("landPlanFreeLessons")}
                      </li>
                    )}
                    {(planFeatureKeys[p.id] ?? []).map((key) => (
                      <li
                        key={key}
                        className={cn(
                          "flex items-center gap-2",
                          key === "planExtra" && "text-text-secondary",
                        )}
                      >
                        <Check className="size-4 text-success" aria-hidden />
                        {t(key)}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={START}
                    onClick={() => track("cta_click", { button: `pricing_${p.id}` })}
                    className={cn(
                      "mt-6 flex h-11 items-center justify-center rounded-[12px] font-display text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      p.highlighted
                        ? "bg-brand-primary text-white hover:bg-brand-primary/90"
                        : "border border-line hover:bg-surface-page",
                    )}
                  >
                    {p.id === "free"
                      ? t("landStartFree")
                      : t("landTryFreeFirst")}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* For companies */}
        <section id="companies" className="scroll-mt-16">
          <div className="mx-auto max-w-[1120px] px-5 py-20">
            <div className="flex flex-col gap-6 rounded-[28px] bg-brand-primary p-8 text-white md:flex-row md:items-center md:justify-between md:p-12">
              <div className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                  <Building2 className="size-5" aria-hidden />
                </span>
                <div>
                  <h2 className="font-display text-2xl font-bold">
                    {t("landCompaniesTitle")}
                  </h2>
                  <p className="max-w-[520px] pt-2 text-white/75">
                    {t("landCompaniesBody")}
                  </p>
                </div>
              </div>
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=Typpi%20for%20teams`}
                onClick={() => track("companies_contact_click")}
                className="inline-flex h-12 shrink-0 items-center justify-center rounded-[12px] bg-white px-6 font-display text-sm font-semibold text-brand-primary outline-none hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white"
              >
                {t("landTalkToUs")}
              </a>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-surface-page">
          <div className="mx-auto max-w-[760px] px-5 py-20">
            <h2 className="font-display text-3xl font-bold tracking-[-0.4px]">
              {t("landFaqTitle")}
            </h2>
            <div className="flex flex-col gap-3 pt-8">
              {faqs.map((f) => (
                <details
                  key={f.q}
                  className="group rounded-2xl border border-line bg-white px-5 py-4 open:pb-5"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between font-display text-[15px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {t(f.q)}
                    <span
                      aria-hidden
                      className="text-xl text-text-secondary transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="pt-3 text-[15px] leading-[1.6] text-text-secondary">
                    {t(f.a)}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section>
          <div className="mx-auto flex max-w-[1120px] flex-col items-center px-5 py-20 text-center">
            <h2 className="font-display text-3xl font-bold tracking-[-0.4px] md:text-4xl">
              {t("landFinalTitle")}
            </h2>
            <p className="pt-3 text-text-secondary">{t("landFinalBody")}</p>
            <CtaButton className="mt-8" label={t("landCta")} button="final" />
          </div>
        </section>
      </main>

      <footer className="border-t border-line-soft">
        <div className="mx-auto flex max-w-[1120px] flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-text-secondary sm:flex-row">
          <Logo size="small" />
          <nav aria-label={t("landFooterAria")} className="flex gap-5">
            <Link href="/terms" className="hover:text-text-primary">
              {t("terms")}
            </Link>
            <Link href="/privacy" className="hover:text-text-primary">
              {t("privacy")}
            </Link>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="hover:text-text-primary"
            >
              {t("landContact")}
            </a>
          </nav>
          <p>© Typpi</p>
        </div>
      </footer>
    </div>
  );
}
