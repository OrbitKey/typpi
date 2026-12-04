import { Suspense } from "react";
import { notFound } from "next/navigation";

import { LessonPlayer } from "@/components/lesson/lesson-player";
import { getContentLesson, listContentLessons } from "@/lib/lesson-content";

/** These lessons are known at build time. Other addresses still open, then fill in. */
export function generateStaticParams() {
  return listContentLessons().map((item) => ({
    section: String(item.section.number),
    lesson: String(item.lesson.number),
  }));
}

export default function SectionLessonPage({
  params,
}: {
  params: Promise<{ section: string; lesson: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <LessonFromParams params={params} />
    </Suspense>
  );
}

async function LessonFromParams({
  params,
}: {
  params: Promise<{ section: string; lesson: string }>;
}) {
  const { section, lesson } = await params;
  const content = getContentLesson(Number(section), Number(lesson));
  if (!content) notFound();
  return <LessonPlayer lesson={content} />;
}
