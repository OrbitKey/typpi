# Typpi – front-end tasks for the beta

**Goal:** launch Section 1 (Friends) as a free beta, measure whether people
finish lessons and want to pay, then decide whether to continue.

Priorities:
- **P0** – needed for the beta launch.
- **P1** – right after launch.
- **P2** – later.

Please open one pull request per task and tick the test checklist in the PR description.

---

## 0. Review what's already done (this push)

- **Landing page at `/`** (`src/app/page.tsx`):
  - Sections: hero, how it works, course, languages, pricing, "For companies", FAQ.
  - Every "Try it free" opens `/lesson`. "Log in" opens `/signup?login=1`.
  - English only for now.
- **Onboarding removed.** `/onboarding/*` and `components/onboarding/*` are deleted.
  - `lib/onboarding.ts` became `lib/languages.ts`.
  - The language picker moved to `components/language/`.
  - The choice cards moved to `components/ui/`.
- **Language, without onboarding** (`components/i18n/locale-provider.tsx`):
  - The order is: profile language, then a language chosen on this device (`typpi.locale`), then a guess from `navigator.languages`.
  - New in the context: `detected`, `confirmed`, `confirm()` and `ready`.
  - `LanguageNotice` shows under the lesson header while the language is only a guess: "Hana will guide you in … · Change · ×".
  - `LanguageButton`: a globe button in the lesson header. It shows the language name on desktop and only the icon on mobile.
  - Both use the same dialog. Changing the language there, or in Settings › Language, saves it to the profile when signed in (`useChangeLanguage`).
- **New i18n keys in all 15 languages** (`lib/i18n.ts`): `langGuideIn`, `langFromBrowser`, `langChange`, `saveProgressTitle`, `saveProgressDesc`, `saveProgressCta`, `notNow`.
- **Guests can play the first lesson.** The middleware (`lib/supabase/proxy.ts`) no longer protects `/lesson`, `/lesson/complete` and `/chats`.
- **After the lesson (`/lesson/complete`):**
  - Guests see "Save progress – it's free", which goes to `/signup`; "Not now" goes to `/`.
  - Guests who press "Save to Phrases" go to `/signup`.
  - Signed-in users see the same as before (paywall for the free plan).
- **Sign-up:**
  - Saves the current language to the profile. It no longer reads onboarding data.
  - `?login=1` starts at the email step.
- **Delete account** now goes to `/`. The Privacy page text was updated: onboarding fields → guide language.
- **Characters:** added `renFriend` (Ren Kobayashi) and `daichi` (Daichi Hayashi). Daichi has no avatar yet, so initials show.
- **Lesson content:**
  - `content/lessons/*.txt` are the teacher's files.
  - `scripts/parse-lessons.mjs` converts them, and the JSON is in `src/content/lessons/`.
  - See `docs/LESSON-CONTENT.md`.
- **Lesson key handling:** the lesson ignores key presses from open dialogs.

Test checklist:
- [ ] `npm run build` passes. `npm run lint` shows no new errors; 3 old ones remain in pathway-view, phrases-view and plans-dialog.
- [ ] Signed out: `/` → "Try it free" → `/lesson` opens; you are not sent to `/signup`.
- [ ] Signed out: `/pathway`, `/phrases` and `/settings` still go to `/signup`.
- [ ] Browser language Vietnamese (Chrome › Settings › Languages, Vietnamese first): the lesson menu is in Vietnamese and the notice says "… Tiếng Việt".
- [ ] Browser language not in the list (e.g. German): English.
- [ ] Notice › "Change": you can pick with the mouse or arrow keys, and the dialog stays open until Continue or Esc. The menu language changes at once.
- [ ] Notice › ×: after a reload the notice doesn't come back.
- [ ] Signed in: the language from the profile wins. Changing it in the lesson header updates `profiles.language`.
- [ ] While the dialog is open, typing in the search box doesn't type into the lesson.
- [ ] Mobile (390px): the globe button is in the lesson header and the notice fits on one line.
- [ ] `/lesson/complete` as a guest: "Save progress" goes to `/signup`; "Not now" goes to `/`.
- [ ] `/lesson/complete` signed in on the free plan: the plans dialog appears as before.
- [ ] `/signup?login=1` starts at the email step, and the magic link signs in an existing account.

---

## 1. P0 · Lesson engine: play a full 10-exchange lesson from JSON

Today `/lesson` plays one hard-coded step ("Running late", typing `okuremasu`). The Section 1 lessons are ready as JSON in `src/content/lessons/`. The types are in `types.ts`; read `docs/LESSON-CONTENT.md` first.

1. **Route:** `/lesson/[section]/[lesson]` loads `section-N-lesson-M.json`. `/lesson` opens 1/1 (Friends, Ren).
2. **Play all 10 exchanges.** For each one:
   - Show the character's message with furigana from `character.segments`.
   - Show `guidance` on the task card.
   - The learner types `reply.syllables` using the current keyboard UI, next-key highlight and hints.
   - If there's a `choice`, show the picker after its kana is typed. Use the same picker as today; it also handles katakana words.
   - Show `react`, then move to the next exchange. The progress bar shows x/10.
3. **Typing rules:**
   - **ん:** accept a single `n` before a consonant other than n or y, and before punctuation. Also accept `nn`.
   - **Both spellings work:** shi/si, chi/ti, tsu/tu, fu/hu, ji/zi, sha/sya…
   - **Keys:** `-` gives ー, and `, . ! ?` give 、 。 ！ ？.
4. **Quiz:** the quiz on `/lesson/complete` comes from `lesson.quiz`.
5. **Guest progress:** a guest's result (stars, XP, saved phrases) is stored in localStorage and written to `lesson_progress` / `saved_phrases` after sign-up. Today it's lost.
6. **Lesson translations** (task card, translations) are English in the JSON. Show them as they are for now (see task 5).

Test:
- [ ] All 5 Section 1 lessons can be finished from start to end, on desktop and mobile.
- [ ] Every `reply.keys` in Section 1 is accepted.
- [ ] Each `commonMistakes` example (the part before →) shows the wrong-key state.
- [ ] Choices work with mouse/tap, 1–3 and Space/Enter.
- [ ] Hints (Tab) work and take away XP.
- [ ] As a guest, finish a lesson, sign up, and the progress appears in Pathway.

## 2. P0 · Pathway: new course order

Sections are now Friends → Part-time job → Work → Home → Health. Remove Coworkers and City life.

- `lib/pathway.ts` and `isPlayableLesson`: Friends lessons 1–5 are playable.
- **Characters:** Ren Kobayashi (`renFriend`), Daichi Hayashi (`daichi`), Yuki Tanaka, Keiko Sato, Dr. Mori.
- **Free:** Friends lessons 1–3. Opening lesson 4+ as a free user shows the plans dialog.
- After the last Friends lesson: Section complete, then the section review (`section-1-review.json`: 12 questions plus a typed message).
- Update `plans.ts`, the paywall and the i18n texts that mention "3 demo lessons in Work".

## 3. P0 · Analytics for the beta decision

Add PostHog or Plausible; Kei decides which. Track these events:

`landing_view`, `cta_click` (which button), `lesson_start`, `first_keystroke`, `exchange_complete` (n), `hint_used`, `lesson_complete`, `quiz_complete` (score), `language_changed` (from → to), `language_notice_dismissed`, `signup_start`, `signup_complete`, `paywall_view`, `checkout_start`, `purchase`, `companies_contact_click`.

- [ ] Funnel: landing → lesson start → lesson complete → signup → paywall → purchase.
- [ ] No personal data in event properties, apart from the user id after sign-up.

## 4. P1 · Translate the landing page

Move the landing text into `lib/i18n-screens.ts`, so visitors see it in their browser language (the locale is already guessed). The language list on the landing page can stay as it is.

## 5. P1 · Lesson content in the learner's language

The JSON has English `translation` and `guidance`. Plan the fields as `{ en, vi, … }`, falling back to English. Kei will provide the translations.

## 6. P1 · Landing page finishing

- Real contact email (`CONTACT_EMAIL` in `src/app/page.tsx`).
- Open Graph image and meta tags.
- Avatars for Ren Kobayashi and Daichi Hayashi (`public/avatars/`, then set them in `lib/characters.ts`).
- Check text and layout in Safari (iOS and macOS).

## 7. P1 · Database clean-up

The app no longer writes `profiles.purpose`, `profiles.level` and `profiles.travel_notify`. Ask Kei whether to keep or drop those columns, and whether to remove the travel "Notify me" request.

## 8. P2 · JLPT labels

Show the JLPT level of each lesson's words on the lesson card (e.g. "N5 · N4") and add a filter in Pathway.

---

### General rules

- Don't change design tokens in `globals.css` without asking. Use the existing Tailwind utilities.
- New user-facing text goes through `t()`, in all 15 languages. Fallback is English, but types require every key.
- Keep everything accessible: buttons are `button`, focus rings stay, dialogs use the existing `Dialog`.
- Next.js 16: read `AGENTS.md` first. `useSearchParams` must sit inside `<Suspense>`.
