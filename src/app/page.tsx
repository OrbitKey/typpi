import { ArrowRight, Building2, Check, Keyboard, Languages, MessageCircle, Sparkles } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { Avatar } from "@/components/chat/avatar";
import { characters, type CharacterId } from "@/lib/characters";
import { languages } from "@/lib/languages";
import { plans } from "@/lib/plans";
import { cn } from "@/lib/utils";

/**
 * Landing page (/). The main button drops people straight into the first
 * lesson – no signup, no onboarding. The guide language is guessed from the
 * browser inside the lesson.
 *
 * English only for now – TODO(i18n): translate with the rest of the app (lib/i18n-screens.ts).
 * TODO(copy): final wording, real testimonials once we have them.
 * TODO(backend): CONTACT_EMAIL for the "For companies" form.
 */
const START = "/lesson";
const CONTACT_EMAIL = "hello@typpi.app"; // TODO: replace with the real address

const sections: { title: string; character: CharacterId; who: string; lessons: string[]; free?: boolean }[] = [
  { title: "Friends", character: "renFriend", who: "Ren, your friend · casual", lessons: ["Making plans", "Running late", "Inviting a friend"], free: true },
  { title: "Part-time job", character: "daichi", who: "Daichi, café staff leader · polite", lessons: ["Asking about a job", "Booking an interview", "Your first shift"] },
  { title: "Work", character: "yuki", who: "Yuki, your manager · polite", lessons: ["Running late", "Asking for a day off", "Calling in sick"] },
  { title: "Home", character: "keiko", who: "Keiko, your landlord · polite", lessons: ["Moving in", "A broken tap", "Paying the rent"] },
  { title: "Health", character: "drMori", who: "Dr. Mori, a clinic doctor · polite", lessons: ["Booking a visit", "Saying your symptoms", "Getting your medicine"] },
];

const faqs = [
  { q: "Do I need an account to try it?", a: "No. Press “Try it free” and you're typing your first Japanese message in seconds. Create a free account after the lesson if you want to save your progress." },
  { q: "Do I need to know Japanese already?", a: "No. Hana shows you every key, explains in your language, and gives hints when you're stuck. If you already know some Japanese, you'll move faster." },
  { q: "Is it an app?", a: "Typpi works in your browser on your phone and computer – nothing to install." },
  { q: "Which language will Hana explain in?", a: "We guess it from your browser and you can change it any time. You always type in Japanese." },
  { q: "Can I cancel?", a: "Yes, any time from Settings. The free lessons stay free." },
];

function CtaButton({ className, children = "Try your first lesson – free" }: { className?: string; children?: React.ReactNode }) {
  return (
    <Link
      href={START}
      className={cn(
        "inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-brand-primary px-7 font-display text-base font-semibold text-white shadow-cta outline-none transition-colors hover:bg-brand-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className
      )}
    >
      {children}
      <ArrowRight className="size-5" aria-hidden />
    </Link>
  );
}

/* Static preview of the lesson screen for the hero. */
function ChatPreview() {
  const yuki = characters.yuki;
  return (
    <div aria-hidden className="relative w-full max-w-[460px] rounded-[28px] border border-line bg-white p-5 shadow-2xl">
      <div className="flex items-center gap-3 border-b border-line-soft pb-4">
        <Avatar src={yuki.avatar} size={40} />
        <div>
          <p className="font-display text-[15px] font-bold text-text-primary">{yuki.name}</p>
          <p className="text-xs text-text-secondary">Your manager · Work</p>
        </div>
        <span className="ml-auto rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-1 font-display text-xs font-semibold text-amber-900">⭐ +10 XP</span>
      </div>

      <div className="flex flex-col gap-4 pt-4">
        <div className="flex items-end gap-2">
          <Avatar src={yuki.avatar} size={28} />
          <div className="rounded-2xl rounded-bl-[4px] bg-bubble-guide px-4 py-3">
            <p lang="ja" className="font-jp text-[17px] leading-8 text-ink">
              <ruby>今日<rt className="text-[10px] text-text-secondary">きょう</rt></ruby>は<ruby>何時<rt className="text-[10px] text-text-secondary">なんじ</rt></ruby>に<ruby>来<rt className="text-[10px] text-text-secondary">き</rt></ruby>ますか？
            </p>
            <p className="text-xs text-text-secondary">What time are you coming today?</p>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface-page px-4 py-3">
          <p className="font-display text-[13px] font-semibold text-text-primary">Tell Tanaka-san you&apos;ll be 10 minutes late.</p>
          <p className="pt-1 font-mono text-sm text-text-secondary">
            o · ku · re · ma · su
          </p>
        </div>

        <div className="ml-auto flex flex-col items-end gap-2">
          <div className="flex gap-2">
            {[
              { k: "遅れます", m: "to be late", ok: true },
              { k: "送れます", m: "can send" },
              { k: "後れます", m: "fall behind" },
            ].map((o) => (
              <span
                key={o.k}
                className={cn(
                  "flex flex-col items-center rounded-xl border px-3 py-2",
                  o.ok ? "border-[1.5px] border-brand-primary bg-surface-tint" : "border-line bg-white"
                )}
              >
                <span lang="ja" className="font-jp text-base text-text-primary">{o.k}</span>
                <span className="text-[10px] text-text-secondary">{o.m}</span>
              </span>
            ))}
          </div>
          <div className="rounded-2xl rounded-br-[4px] bg-surface-tint px-4 py-2.5">
            <p lang="ja" className="font-jp text-[17px] text-ink">10分遅れます。</p>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-5 hidden items-center gap-2 rounded-2xl border border-bubble-guide-line bg-white px-3 py-2 shadow-lg sm:flex">
        <Avatar src={characters.hana.avatar} size={28} />
        <p className="text-xs text-text-primary">
          <span className="font-semibold">Hana:</span> ん needs two n&apos;s – type <span className="font-mono">nn</span>
        </p>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-text-primary">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-line-soft bg-white/90 backdrop-blur-[12px]">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-5">
          <Link href="/" aria-label="Typpi home" className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Logo size="small" />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-7 font-display text-sm font-medium text-text-secondary md:flex">
            <a href="#how" className="hover:text-text-primary">How it works</a>
            <a href="#course" className="hover:text-text-primary">Course</a>
            <a href="#pricing" className="hover:text-text-primary">Pricing</a>
            <a href="#companies" className="hover:text-text-primary">For companies</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/signup?login=1" className="rounded-[12px] px-3 py-2 font-display text-sm font-semibold text-text-secondary outline-none hover:text-text-primary focus-visible:ring-2 focus-visible:ring-ring">
              Log in
            </Link>
            <Link href={START} className="rounded-[12px] bg-brand-primary px-4 py-2 font-display text-sm font-semibold text-white outline-none hover:bg-brand-primary/90 focus-visible:ring-2 focus-visible:ring-ring">
              Try it free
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
                For people living and working in Japan
              </p>
              <h1 className="pt-5 font-display text-[40px] leading-[1.1] font-bold tracking-[-0.8px] md:text-[56px]">
                Learn to text in <span className="text-text-accent">real Japanese</span>.
              </h1>
              <p className="max-w-[520px] pt-5 text-lg leading-[1.6] text-text-secondary">
                Chat with a friend, your manager or your landlord. Type the romaji, pick the right kanji and hit send – the way people in Japan really write.
              </p>
              <div className="flex flex-col items-start gap-3 pt-8 sm:flex-row sm:items-center">
                <CtaButton />
                <span className="text-sm text-text-secondary">No signup · about 3 minutes</span>
              </div>
            </div>
            <div className="flex justify-center md:justify-end">
              <ChatPreview />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-16">
          <div className="mx-auto max-w-[1120px] px-5 py-20">
            <h2 className="font-display text-3xl font-bold tracking-[-0.4px]">How it works</h2>
            <p className="max-w-[560px] pt-3 text-text-secondary">Short chats, 3–5 minutes each. Every message is something you&apos;ll really need to send.</p>
            <div className="grid gap-5 pt-10 md:grid-cols-3">
              {[
                { icon: MessageCircle, t: "Read the message", d: "Furigana over every kanji, romaji and a translation in your language." },
                { icon: Keyboard, t: "Type your reply", d: "The on-screen keyboard shows each key. Learn the tricky parts: ん, small っ and ー." },
                { icon: Check, t: "Pick the right kanji", d: "Choose between words that sound the same – 遅れます, 送れます, 後れます – just like on a real phone." },
              ].map(({ icon: Icon, t, d }, i) => (
                <div key={t} className="rounded-[20px] border border-line p-6">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-surface-tint">
                    <Icon className="size-5 text-text-primary" aria-hidden />
                  </span>
                  <h3 className="pt-5 font-display text-lg font-bold">
                    <span className="text-text-secondary">{i + 1}. </span>
                    {t}
                  </h3>
                  <p className="pt-2 text-[15px] leading-[1.6] text-text-secondary">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Course */}
        <section id="course" className="scroll-mt-16 bg-surface-page">
          <div className="mx-auto max-w-[1120px] px-5 py-20">
            <h2 className="font-display text-3xl font-bold tracking-[-0.4px]">From your first message to your first job</h2>
            <p className="max-w-[600px] pt-3 text-text-secondary">
              Five sections, each with its own character. Start casual with a friend, then move to polite Japanese for work and daily life. New sections open one by one.
            </p>
            <ol className="grid gap-4 pt-10 sm:grid-cols-2 lg:grid-cols-5">
              {sections.map((s, i) => {
                const c = characters[s.character];
                return (
                  <li key={s.title} className="flex flex-col rounded-[20px] border border-line bg-white p-5">
                    <div className="flex items-center justify-between">
                      <Avatar src={c.avatar} alt={c.name} size={44} />
                      {s.free ? (
                        <span className="rounded-full bg-success-tint px-2 py-0.5 font-display text-[11px] font-bold text-success">FREE</span>
                      ) : (
                        <span className="font-display text-xs font-semibold text-text-secondary">{i + 1}</span>
                      )}
                    </div>
                    <h3 className="pt-4 font-display text-base font-bold">{s.title}</h3>
                    <p className="pt-0.5 text-xs text-text-secondary">{s.who}</p>
                    <ul className="flex flex-col gap-1.5 pt-4 text-sm text-text-primary">
                      {s.lessons.map((l) => (
                        <li key={l} className="flex items-start gap-1.5">
                          <span aria-hidden className="mt-[7px] size-1.5 shrink-0 rounded-full bg-action-accent" />
                          {l}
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
                <h2 className="font-display text-3xl font-bold tracking-[-0.4px]">Hana explains in your language</h2>
                <p className="max-w-[600px] pt-3 text-text-secondary">
                  Your guide Hana gives hints, translations and culture tips in {languages.length} languages. You always type in Japanese.
                </p>
              </div>
            </div>
            <ul className="flex flex-wrap gap-2 pt-8">
              {languages.map((l) => (
                <li key={l.code} dir={l.dir} className="rounded-full border border-line px-3.5 py-1.5 text-sm text-text-primary">
                  {l.native}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-16 bg-surface-page">
          <div className="mx-auto max-w-[1120px] px-5 py-20">
            <h2 className="font-display text-3xl font-bold tracking-[-0.4px]">Simple pricing</h2>
            <p className="pt-3 text-text-secondary">Start free. Upgrade when you want the full course.</p>
            <div className="grid gap-5 pt-10 md:grid-cols-3">
              {plans.map((p) => (
                <div
                  key={p.id}
                  className={cn(
                    "flex flex-col rounded-[20px] border bg-white p-6",
                    p.highlighted ? "border-[1.5px] border-brand-primary shadow-lg" : "border-line"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold">{p.name}</h3>
                    {p.highlighted && (
                      <span className="rounded-full bg-action-accent/15 px-2 py-0.5 font-display text-[11px] font-bold text-brand-secondary-text">POPULAR</span>
                    )}
                  </div>
                  <p className="pt-3 font-display">
                    <span className="text-4xl font-bold">{p.price}</span>
                    {p.period && <span className="text-sm text-text-secondary"> {p.period}</span>}
                  </p>
                  <ul className="flex flex-1 flex-col gap-2 pt-5 text-sm">
                    {p.description && (
                      <li className="flex items-center gap-2">
                        <Check className="size-4 text-success" aria-hidden />
                        {p.description}
                      </li>
                    )}
                    {p.features.map((f) => (
                      <li key={f.label} className={cn("flex items-center gap-2", f.soon && "text-text-secondary")}>
                        <Check className="size-4 text-success" aria-hidden />
                        {f.label}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={START}
                    className={cn(
                      "mt-6 flex h-11 items-center justify-center rounded-[12px] font-display text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      p.highlighted ? "bg-brand-primary text-white hover:bg-brand-primary/90" : "border border-line hover:bg-surface-page"
                    )}
                  >
                    {p.id === "free" ? "Start free" : "Try free first"}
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
                  <h2 className="font-display text-2xl font-bold">Hiring foreign staff?</h2>
                  <p className="max-w-[520px] pt-2 text-white/75">
                    Help your team write polite Japanese messages from day one – shift changes, calling in sick, reporting to a manager. Team plans for companies, agencies and schools.
                  </p>
                </div>
              </div>
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=Typpi%20for%20teams`}
                className="inline-flex h-12 shrink-0 items-center justify-center rounded-[12px] bg-white px-6 font-display text-sm font-semibold text-brand-primary outline-none hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white"
              >
                Talk to us
              </a>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-surface-page">
          <div className="mx-auto max-w-[760px] px-5 py-20">
            <h2 className="font-display text-3xl font-bold tracking-[-0.4px]">Questions</h2>
            <div className="flex flex-col gap-3 pt-8">
              {faqs.map((f) => (
                <details key={f.q} className="group rounded-2xl border border-line bg-white px-5 py-4 open:pb-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-display text-[15px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {f.q}
                    <span aria-hidden className="text-xl text-text-secondary transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="pt-3 text-[15px] leading-[1.6] text-text-secondary">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section>
          <div className="mx-auto flex max-w-[1120px] flex-col items-center px-5 py-20 text-center">
            <h2 className="font-display text-3xl font-bold tracking-[-0.4px] md:text-4xl">Send your first Japanese message today</h2>
            <p className="pt-3 text-text-secondary">It takes about 3 minutes. No signup needed.</p>
            <CtaButton className="mt-8" />
          </div>
        </section>
      </main>

      <footer className="border-t border-line-soft">
        <div className="mx-auto flex max-w-[1120px] flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-text-secondary sm:flex-row">
          <Logo size="small" />
          <nav aria-label="Footer" className="flex gap-5">
            <Link href="/terms" className="hover:text-text-primary">Terms</Link>
            <Link href="/privacy" className="hover:text-text-primary">Privacy</Link>
            <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-text-primary">Contact</a>
          </nav>
          <p>© Typpi</p>
        </div>
      </footer>
    </div>
  );
}
