import lesson11 from "@/content/lessons/section-1-lesson-1.json";
import lesson12 from "@/content/lessons/section-1-lesson-2.json";
import lesson13 from "@/content/lessons/section-1-lesson-3.json";
import lesson14 from "@/content/lessons/section-1-lesson-4.json";
import lesson15 from "@/content/lessons/section-1-lesson-5.json";
import lesson31 from "@/content/lessons/section-3-lesson-1.json";
import review1 from "@/content/lessons/section-1-review.json";
import type { Lesson, SectionReview } from "@/content/lessons/types";

const byKey: Record<string, Lesson> = {
  "1-1": lesson11 as Lesson,
  "1-2": lesson12 as Lesson,
  "1-3": lesson13 as Lesson,
  "1-4": lesson14 as Lesson,
  "1-5": lesson15 as Lesson,
  "3-1": lesson31 as Lesson,
};

/** A lesson written by the teacher, already converted to JSON. */
export function getContentLesson(section: number, lesson: number): Lesson | null {
  return byKey[`${section}-${lesson}`] ?? null;
}

export function listContentLessons(): Lesson[] {
  return Object.values(byKey);
}

const reviews: Record<number, SectionReview> = {
  1: review1 as SectionReview,
};

/** Section review written by the teacher: 12 questions and one typed message. */
export function getSectionReview(section: number): SectionReview | null {
  return reviews[section] ?? null;
}
