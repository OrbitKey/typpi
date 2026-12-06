import type { Locale } from "@/lib/i18n";

import es from "./es.json";
import fil from "./fil.json";
import id from "./id.json";
import pt from "./pt.json";
import ru from "./ru.json";
import vi from "./vi.json";
import zh from "./zh.json";

/** English source → translation. Extra locales land here until Kei fills the JSON fields. */
export const lessonLocalePacks: Partial<Record<Exclude<Locale, "en">, Record<string, string>>> = {
  vi,
  id,
  fil,
  pt,
  es,
  ru,
  zh,
};
