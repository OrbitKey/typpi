"use client";

import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { AppRail } from "@/components/app/app-rail";
import { useLocale } from "@/components/i18n/locale-provider";
import { ChatList } from "@/components/lesson/chat-list";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { LessonPlayer } from "@/components/lesson/lesson-player";
import type { Lesson, QuizQuestion, SectionReview } from "@/content/lessons/types";
import { track } from "@/lib/analytics";
import { characters } from "@/lib/characters";
import { resolveSectionReview } from "@/lib/lesson-locale";
import { cn } from "@/lib/utils";

type Option = { text: string; correct: boolean };

const XP_PER_ANSWER = 5;

/** Keep the correct answer off the first card, in a stable order. */
function optionsFromQuiz(question: QuizQuestion, index: number): Option[] {
  const items: Option[] = [
    { text: question.correct, correct: true },
    ...question.wrong.map((item) => ({ text: item.text, correct: false })),
  ];
  const shift = (index % Math.max(items.length - 1, 1)) + 1;
  return [...items.slice(shift % items.length), ...items.slice(0, shift % items.length)];
}

function hasJapanese(text: string) {
  return /[\u3040-\u30ff\u4e00-\u9faf]/.test(text);
}

/** One exchange whose keys are the review's typed message. Lesson number 0 marks a review. */
function lessonFromReview(review: SectionReview): Lesson | null {
  const typed = review.typedMessage;
  if (!typed) return null;
  return {
    section: review.section,
    lesson: { number: 0, title: "Section review" },
    description: "",
    taskGoal: typed.prompt,
    newWords: [],
    reviewWords: "",
    hanaTip: "",
    cultureTip: "",
    saveToPhrases: [],
    quiz: [],
    exchanges: [
      {
        id: 1,
        character: { text: "", segments: [], romaji: "", translation: "" },
        guidance: typed.prompt,
        reply: {
          text: typed.answer,
          segments: typed.segments,
          kana: typed.kana,
          romaji: typed.romaji,
          keys: typed.keys,
          syllables: typed.syllables,
          translation: typed.translation,
        },
        alsoAccept: typed.alsoAccept,
        choice: null,
        commonMistakes: [],
        tag: "REVIEW",
        react: null,
      },
    ],
  };
}

/** 12 questions from the section review, then the one message the learner types. */
export function ReviewPlayer({ review: rawReview }: { review: SectionReview }) {
  const { t, locale } = useLocale();
  const review = resolveSectionReview(rawReview, locale);
  const partner = characters.renFriend;
  const questions = review.quiz.map((item, index) => ({
    question: item.question,
    options: optionsFromQuiz(item, index),
  }));
  const typedLesson = lessonFromReview(review);
  const [phase, setPhase] = useState<"quiz" | "type" | "done">("quiz");
  const [q, setQ] = useState(0);
  const [selected, setSelected] = useState(0);
  const [score, setScore] = useState(0);
  const [typedXp, setTypedXp] = useState(0);
  const [translations, setTranslations] = useState(true);

  if (phase === "type" && typedLesson) {
    return (
      <LessonPlayer
        lesson={typedLesson}
        onFinish={(xp) => {
          setTypedXp(xp);
          setPhase("done");
        }}
      />
    );
  }

  const current = questions[q];
  const quizXp = score * XP_PER_ANSWER;
  const finished = phase === "done";

  const check = () => {
    if (!current) return;
    const nextScore = score + (current.options[selected]?.correct ? 1 : 0);
    setScore(nextScore);
    if (q + 1 < questions.length) {
      setQ(q + 1);
      setSelected(0);
    } else {
      track("quiz_complete", {
        score: nextScore,
        total: questions.length,
        skipped: false,
        section: review.section.number,
        lesson: 0,
      });
      setPhase(typedLesson ? "type" : "done");
    }
  };

  const actions = finished ? (
    <Link
      href="/pathway"
      className="flex h-12 w-full items-center justify-center gap-1.5 rounded-[12px] bg-brand-primary font-display text-sm font-semibold text-white outline-none hover:bg-brand-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      {t("secCompleteBack")}
      <ArrowRight className="size-4" aria-hidden />
    </Link>
  ) : (
    <>
      <button
        type="button"
        onClick={check}
        className="flex h-12 w-full items-center justify-center gap-1.5 rounded-[12px] bg-brand-primary font-display text-sm font-semibold text-white outline-none hover:bg-brand-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 max-md:order-2"
      >
        Check
        <ArrowRight className="size-4 md:hidden" aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => {
          track("quiz_complete", {
            score,
            total: questions.length,
            skipped: true,
            section: review.section.number,
            lesson: 0,
          });
          setPhase(typedLesson ? "type" : "done");
        }}
        className="mx-auto block rounded-sm py-1 font-display text-sm font-medium text-text-secondary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring max-md:order-1"
      >
        Skip quiz
      </button>
    </>
  );

  return (
    <div className="flex min-h-dvh bg-surface-page md:min-h-screen md:bg-white">
      <div className="hidden md:contents">
        <AppRail active="chats" />
      </div>
      <ChatList
        unit={`Section ${review.section.number}`}
        unitTitle={review.section.title}
        scenarioProgress={t("pathSectionReview")}
        progressLabel={finished ? `${questions.length}/${questions.length}` : `${q + 1}/${questions.length}`}
        activeName={partner.name}
        activeAvatar={partner.avatar ?? ""}
        activePreview={partner.role}
        done={finished}
      />
      <main className="flex h-dvh min-w-0 flex-1 flex-col md:h-screen">
        <LessonHeader
          name={partner.name}
          subtitle={`${partner.role} · ${review.section.title}`}
          avatar={partner.avatar ?? ""}
          step={finished ? questions.length : q + 1}
          totalSteps={questions.length}
          xp={quizXp + typedXp}
          translations={translations}
          onToggleTranslations={() => setTranslations((value) => !value)}
          done={finished}
        />
        <div className="flex flex-1 flex-col overflow-y-auto px-4 py-4 md:items-center md:justify-center md:px-8 md:py-10">
          <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4">
            {finished ? (
              <section className="flex flex-col items-center gap-3 rounded-[20px] border border-line bg-white px-5 py-6 text-center shadow-xs">
                <span className="flex size-10 items-center justify-center rounded-full bg-success text-white">
                  <Check className="size-5" strokeWidth={3} aria-hidden />
                </span>
                <h1 className="font-display text-xl leading-6 font-semibold text-text-primary">{t("pathSectionReview")}</h1>
                <p className="font-display text-sm font-semibold text-success">
                  Quick check · {score}/{questions.length} correct
                </p>
                <p className="font-display text-[13px] text-text-secondary">+{quizXp + typedXp} XP</p>
                {review.typedMessage ? (
                  <p lang="ja" className="font-jp text-lg leading-7 text-text-primary">
                    {review.typedMessage.answer}
                  </p>
                ) : null}
              </section>
            ) : current ? (
              <section aria-labelledby="review-q" className="rounded-[20px] border border-line bg-white p-6 shadow-xs max-md:border-0 max-md:bg-transparent max-md:p-0 max-md:shadow-none">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-display text-xs leading-4 font-semibold tracking-[0.6px] text-text-secondary uppercase">
                    Quick check · {q + 1} of {questions.length}
                  </p>
                  <span className="flex items-center gap-1.5" aria-hidden>
                    {questions.map((_, i) => (
                      <span
                        key={i}
                        className={cn(
                          "rounded-full",
                          i === q ? "h-1.5 w-4 bg-brand-primary" : "size-1.5",
                          i !== q && (i < q ? "bg-brand-primary" : "bg-slate-200")
                        )}
                      />
                    ))}
                  </span>
                </div>
                <h2 id="review-q" className="pt-4 pb-4 text-[22px] leading-7 font-semibold text-text-primary md:pt-5 md:text-[17px] md:font-medium">
                  {current.question}
                </h2>
                <div role="radiogroup" aria-labelledby="review-q" className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  {current.options.map((option, i) => (
                    <button
                      key={option.text}
                      type="button"
                      role="radio"
                      aria-checked={selected === i}
                      onClick={() => setSelected(i)}
                      className={cn(
                        "flex items-center justify-start gap-3 rounded-2xl border px-4 py-3.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:h-24 md:justify-center md:px-3 md:py-0 md:text-center",
                        selected === i
                          ? "border-[1.5px] border-brand-primary bg-surface-tint"
                          : "border-line bg-white hover:bg-surface-page"
                      )}
                    >
                      <span
                        lang={hasJapanese(option.text) ? "ja" : undefined}
                        className={cn(
                          "text-[15px] leading-6 text-text-primary",
                          hasJapanese(option.text) && "font-jp text-xl leading-8 md:text-2xl"
                        )}
                      >
                        {option.text}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="mt-5 hidden flex-col gap-3 md:flex">{actions}</div>
              </section>
            ) : null}
            {finished ? <div className="hidden md:block">{actions}</div> : null}
          </div>
        </div>
        <div className="flex flex-col items-center gap-2 px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
          {actions}
        </div>
      </main>
    </div>
  );
}
