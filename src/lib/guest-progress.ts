import { createClient } from "@/lib/supabase/client";

const KEY = "typpi.guestProgress";

export type GuestLessonResult = {
  lessonId: string;
  stars: number;
  xp: number;
  phraseIds: string[];
};

/** 3 when every quiz answer is right, 2 when at least half are, 1 otherwise. Skipping the quiz keeps 2. */
export function resultStars(score: number, total: number, skipped: boolean) {
  if (skipped || total === 0) return 2;
  if (score >= total) return 3;
  if (score * 2 >= total) return 2;
  return 1;
}

export function lessonPhraseId(section: number, lesson: number, exchangeId: number) {
  return `${section}-${lesson}-${exchangeId}`;
}

function readGuestLessons(): Record<string, GuestLessonResult> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, GuestLessonResult>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeGuestLessons(lessons: Record<string, GuestLessonResult>) {
  localStorage.setItem(KEY, JSON.stringify(lessons));
}

/** Remember a finished lesson until the guest has an account. */
export function saveGuestLesson(result: GuestLessonResult) {
  const lessons = readGuestLessons();
  lessons[result.lessonId] = result;
  writeGuestLessons(lessons);
}

async function writeResult(userId: string, result: GuestLessonResult) {
  const supabase = createClient();
  const { error: progressError } = await supabase.from("lesson_progress").upsert(
    {
      user_id: userId,
      lesson_id: result.lessonId,
      stars: result.stars,
      xp: result.xp,
      completed_at: new Date().toISOString(),
    },
    { onConflict: "user_id,lesson_id" }
  );
  if (progressError) return false;

  if (result.phraseIds.length === 0) return true;
  const { data: existing, error: readError } = await supabase
    .from("saved_phrases")
    .select("phrase_id")
    .eq("user_id", userId);
  if (readError) return false;
  const have = new Set((existing ?? []).map((row) => row.phrase_id as string));
  const missing = result.phraseIds.filter((id) => !have.has(id));
  if (missing.length === 0) return true;
  const { error: insertError } = await supabase
    .from("saved_phrases")
    .insert(missing.map((phrase_id) => ({ user_id: userId, phrase_id })));
  return !insertError;
}

/** Signed-in learners are written immediately. Guests stay in localStorage. */
export async function persistLessonResult(result: GuestLessonResult) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    saveGuestLesson(result);
    return;
  }
  await writeResult(user.id, result);
}

/** Move a guest's saved lessons into the account. Leaves localStorage in place if a write fails. */
export async function flushGuestProgress() {
  const lessons = readGuestLessons();
  const results = Object.values(lessons);
  if (results.length === 0) return;
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  for (const result of results) {
    const ok = await writeResult(user.id, result);
    if (!ok) return;
  }
  localStorage.removeItem(KEY);
}
