import type { Exchange, Lesson, LocalizedString, QuizQuestion, SectionReview } from "@/content/lessons/types";
import { lessonLocalePacks } from "@/content/lessons/i18n";
import { isLocale, type Locale } from "@/lib/i18n";

/** Read a lesson string in the learner's language, falling back to English. */
export function localize(value: LocalizedString | null | undefined, locale: string): string {
  if (value == null) return "";
  if (typeof value === "string") {
    const lang = isLocale(locale) ? locale : "en";
    if (lang === "en") return value;
    return lessonLocalePacks[lang]?.[value] ?? value;
  }
  const lang = isLocale(locale) ? locale : "en";
  return value[lang] ?? value.en;
}

function localizeOptional(value: LocalizedString | null | undefined, locale: string): string | undefined {
  if (value == null) return undefined;
  return localize(value, locale);
}

function localizeQuiz(question: QuizQuestion, locale: string): QuizQuestion {
  return {
    ...question,
    question: localize(question.question, locale),
    explanation: question.explanation == null ? question.explanation : localize(question.explanation, locale),
    wrong: question.wrong.map((item) => ({
      ...item,
      why: item.why == null ? item.why : localize(item.why, locale),
    })),
  };
}

function localizeExchange(exchange: Exchange, locale: string): Exchange {
  return {
    ...exchange,
    character: {
      ...exchange.character,
      translation: localize(exchange.character.translation, locale),
    },
    guidance: localize(exchange.guidance, locale),
    reply: {
      ...exchange.reply,
      translation: localize(exchange.reply.translation, locale),
    },
    tagNote: localizeOptional(exchange.tagNote, locale),
    choice: exchange.choice
      ? {
          ...exchange.choice,
          options: exchange.choice.options.map((option) => ({
            ...option,
            meaning: localize(option.meaning, locale),
            why: localizeOptional(option.why, locale),
          })),
        }
      : null,
    react: exchange.react
      ? {
          ...exchange.react,
          translation: localizeOptional(exchange.react.translation, locale),
        }
      : null,
  };
}

/** Resolve every learner-facing English field into the active locale. */
export function resolveLesson(lesson: Lesson, locale: string): Lesson {
  return {
    ...lesson,
    section: { ...lesson.section, title: localize(lesson.section.title, locale) },
    lesson: { ...lesson.lesson, title: localize(lesson.lesson.title, locale) },
    description: localize(lesson.description, locale),
    taskGoal: localize(lesson.taskGoal, locale),
    hanaTip: localize(lesson.hanaTip, locale),
    cultureTip: localize(lesson.cultureTip, locale),
    newWords: lesson.newWords.map((word) => ({
      ...word,
      meaning: localizeOptional(word.meaning, locale),
    })),
    exchanges: lesson.exchanges.map((exchange) => localizeExchange(exchange, locale)),
    quiz: lesson.quiz.map((item) => localizeQuiz(item, locale)),
  };
}

export function resolveSectionReview(review: SectionReview, locale: string): SectionReview {
  return {
    ...review,
    section: { ...review.section, title: localize(review.section.title, locale) },
    quiz: review.quiz.map((item) => localizeQuiz(item, locale)),
    typedMessage: review.typedMessage
      ? {
          ...review.typedMessage,
          prompt: localize(review.typedMessage.prompt, locale),
          translation: localize(review.typedMessage.translation, locale),
          check: localize(review.typedMessage.check, locale),
        }
      : null,
  };
}

export function lessonLocale(locale: string): Locale {
  return isLocale(locale) ? locale : "en";
}
