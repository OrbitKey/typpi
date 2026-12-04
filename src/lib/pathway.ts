import type { CharacterId } from "@/lib/characters";
import type { MessageKey } from "@/lib/i18n";

/* Pathway content. Friends lessons 1–5 are playable. Later sections are titles until their lessons exist. */
export type LessonStatus = "done" | "current" | "locked" | "upgrade";

export type PathLesson = {
  id: string;
  title: string;
  subtitle: string;
  /** Needs a paid plan. Friends lessons 4 and 5. */
  paid?: boolean;
  /** Set only when a duration is known. */
  minutes?: number;
};

/** Lessons that have a playable chat. */
export function isPlayableLesson(id: string) {
  return /^1-[1-5]$/.test(id);
}

/** `/lesson/1/2` for a lesson id `1-2`. */
export function lessonHref(id: string) {
  const match = /^(\d+)-(\d+)$/.exec(id);
  return match ? `/lesson/${match[1]}/${match[2]}` : "/lesson";
}

/** Friends section review. Other sections have no review file yet. */
export function sectionReviewHref(section = 1) {
  return `/lesson/${section}/review`;
}

export const friendsLessons: PathLesson[] = [
  { id: "1-1", title: "Making plans", subtitle: "Agree on a day to meet" },
  { id: "1-2", title: "Running late", subtitle: "Tell a friend you'll be late" },
  { id: "1-3", title: "Inviting a friend", subtitle: "Invite them to lunch" },
  { id: "1-4", title: "Saying no", subtitle: "Say a day doesn't work", paid: true },
  { id: "1-5", title: "Sharing good news", subtitle: "Tell them your good news", paid: true },
];

export const lockedSections: {
  id: string;
  character: CharacterId;
  hint: MessageKey;
}[] = [
  { id: "part-time", character: "daichi", hint: "pathComingSoon" },
  { id: "work", character: "yuki", hint: "pathComingSoon" },
  { id: "home", character: "keiko", hint: "pathComingSoon" },
  { id: "health", character: "drMori", hint: "pathComingSoon" },
];
