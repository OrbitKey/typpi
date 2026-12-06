/** Types for the JSON made by scripts/parse-lessons.mjs. */

/**
 * Learner-facing copy in lesson JSON: `{ en, vi, … }`.
 * A plain `string` is allowed after resolveLesson (display) or as a short-lived legacy form.
 * Missing locales fall back to `en`.
 */
export type LocalizedString = string | ({ en: string } & Partial<Record<string, string>>);

/** A piece of Japanese text with an optional furigana reading. */
export type Segment = { text: string; ruby?: string };
/** One typed unit: what appears (kana) and the keys to press (romaji). ん = "nn", っ = doubled letter, ー = "-" */
export type Syllable = { kana: string; romaji: string };

export type ChoiceOption = { text: string; meaning: string; correct: boolean; why?: string };
/** Kanji / katakana picker: the learner types `kana`, then picks one option. */
export type Choice = { kana: string; options: ChoiceOption[] };

export type QuizQuestion = {
  type: string; // "Meaning → kanji", "Typing keys", "Kanji → reading", "Fill the gap", …
  question: string;
  correct: string;
  wrong: { text: string; why?: string }[];
  explanation?: string | null;
  fromLesson?: number;
};

export type Exchange = {
  id: number; // 1–10
  character: { text: string; segments: Segment[]; romaji: string; translation: LocalizedString };
  guidance: LocalizedString; // task card text, e.g. "Say sorry, casually."
  reply: {
    text: string; // final reply with kanji, e.g. "ちょっと遅れる！"
    segments: Segment[];
    kana: string; // full reading, e.g. "ちょっとおくれる！"
    romaji: string; // display romaji (Hepburn)
    keys: string; // exact keys, e.g. "chottookureru!"
    syllables: Syllable[]; // keys split per kana – drives the keyboard and hints
    translation: LocalizedString;
  };
  alsoAccept: string[];
  choice: Choice | null;
  commonMistakes: string[];
  tag: "NEW" | "REVIEW" | string;
  tagNote?: string;
  react: { text: string; romaji?: string; translation?: LocalizedString } | null;
};

export type Lesson = {
  section: { number: number; title: string };
  lesson: { number: number; title: string };
  description: string;
  taskGoal: string;
  newWords: { text: string; reading?: string; meaning?: string }[];
  reviewWords: string;
  hanaTip: string;
  cultureTip: string;
  saveToPhrases: number[]; // exchange ids
  exchanges: Exchange[];
  quiz: QuizQuestion[];
};

export type SectionReview = {
  section: { number: number; title: string };
  quiz: QuizQuestion[];
  typedMessage: {
    prompt: string;
    answer: string;
    segments: Segment[];
    kana: string;
    romaji: string;
    keys: string;
    syllables: Syllable[];
    translation: LocalizedString;
    alsoAccept: string[];
    check: string;
  } | null;
};
