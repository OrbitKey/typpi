/* ----------------------------------------------------------------------------
 * Languages Hana can guide lessons in (also the interface language). `native` is shown bold, `english` as the hint.
 * `dir: "rtl"` rows (Urdu) are right-aligned.
 * ------------------------------------------------------------------------- */
export type Language = {
  code: string;
  native: string;
  english: string;
  dir?: "rtl";
};

export const languages: Language[] = [
  { code: "en", native: "English", english: "English" },
  { code: "vi", native: "Tiếng Việt", english: "Vietnamese" },
  { code: "id", native: "Bahasa Indonesia", english: "Indonesian" },
  { code: "ne", native: "नेपाली", english: "Nepali" },
  { code: "my", native: "မြန်မာ", english: "Burmese" },
  { code: "fil", native: "Filipino", english: "Filipino" },
  { code: "bn", native: "বাংলা", english: "Bengali" },
  { code: "ur", native: "اردو", english: "Urdu", dir: "rtl" },
  { code: "zh", native: "中文", english: "Chinese" },
  { code: "ko", native: "한국어", english: "Korean" },
  { code: "pt", native: "Português", english: "Portuguese" },
  { code: "es", native: "Español", english: "Spanish" },
  { code: "ru", native: "Русский", english: "Russian" },
  { code: "si", native: "සිංහල", english: "Sinhala" },
  { code: "mn", native: "Монгол", english: "Mongolian" },
];

/** Case- and diacritic-insensitive match on native + English name. */
export function normalise(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

export function filterLanguages(query: string) {
  const q = normalise(query);
  if (!q) return languages;
  return languages.filter(
    (l) => normalise(l.native).includes(q) || normalise(l.english).includes(q)
  );
}

/** Best guess from the browser language, falling back to English. */
/** Browser codes that map to a different code in our list. */
const aliases: Record<string, string> = { tl: "fil" };

/**
 * Best guess from the browser's language list (navigator.languages, in order of
 * preference), falling back to English. e.g. ["vi-VN", "en"] → "vi".
 */
export function detectLanguage(): string {
  if (typeof navigator === "undefined") return "en";
  const prefs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const pref of prefs) {
    const base = pref?.toLowerCase().split("-")[0];
    if (!base) continue;
    const code = aliases[base] ?? base;
    if (languages.some((l) => l.code === code)) return code;
  }
  return "en";
}

/** Native name for a code, e.g. "vi" → "Tiếng Việt". */
export function languageLabel(code: string) {
  return languages.find((l) => l.code === code)?.native ?? "English";
}
