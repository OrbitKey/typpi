import { notFound } from "next/navigation";

import { LessonPlayer } from "@/components/lesson/lesson-player";
import { getContentLesson } from "@/lib/lesson-content";

/** Friends, lesson 1. Other lessons live at /lesson/[section]/[lesson]. */
export default function LessonPage() {
  const lesson = getContentLesson(1, 1);
  if (!lesson) notFound();
  return <LessonPlayer lesson={lesson} />;
}
