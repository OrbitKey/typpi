import { lessonLocalePacks } from "@/content/lessons/i18n";
import type { Exchange, Lesson, LocalizedString, QuizQuestion, SectionReview } from "@/content/lessons/types";
import { isLocale, type Locale } from "@/lib/i18n";

/**
 * Read translation / guidance (and any LocalizedString) in the learner's language.
 * Object form: value[locale] ?? value.en.
 * Plain string: look up the i18n pack, else keep English.
 */
export function localize(value: LocalizedString | null | undefined, locale: string): string {
  if (value == null) return "";
  const lang = isLocale(locale) ? locale : "en";
  if (typeof value === "string") {
    if (lang === "en") return value;
    return lessonLocalePacks[lang]?.[value] ?? value;
  }
  return value[lang] ?? value.en;
}

function localizeOptional(value: LocalizedString | null | undefined, locale: string): string | undefined {
  if (value == null) return undefined;
  return localize(value, locale);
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
    react: exchange.react
      ? {
          ...exchange.react,
          translation: localizeOptional(exchange.react.translation, locale),
        }
      : null,
  };
}

/** Resolve translation / guidance (and related LocalizedString fields) for the active locale. */
export function resolveLesson(lesson: Lesson, locale: string): Lesson {
  return {
    ...lesson,
    exchanges: lesson.exchanges.map((exchange) => localizeExchange(exchange, locale)),
  };
}

export function resolveSectionReview(review: SectionReview, locale: string): SectionReview {
  return {
    ...review,
    typedMessage: review.typedMessage
      ? {
          ...review.typedMessage,
          translation: localize(review.typedMessage.translation, locale),
        }
      : null,
  };
}

export function lessonLocale(locale: string): Locale {
  return isLocale(locale) ? locale : "en";
}
