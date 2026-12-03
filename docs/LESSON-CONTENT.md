# Lesson content: text files → JSON

Lessons are written by the teacher as plain text files, following the Typpi Lesson Writing Guide template. They live in `content/lessons/`:

- `section-N-lesson-M.txt` – one lesson (10 exchanges + 3 quiz questions)
- `section-N-review.txt` – the section review (12 questions + 1 typed message)

The app reads JSON, not the text files. To convert:

```bash
node scripts/parse-lessons.mjs content/lessons/*.txt --out src/content/lessons
```

- Output: one `.json` per file in `src/content/lessons/`. The types are in `src/content/lessons/types.ts`.
- No dependencies; Node 18+.
- Run it again whenever a text file changes, and commit both the `.txt` and the `.json`.

## What the converter adds

| Field | What it is | Used for |
| --- | --- | --- |
| `segments` | the message split into `{ text, ruby? }` from READINGS | furigana (`<ruby>`) |
| `reply.kana` | full kana reading of the reply | showing what's being typed |
| `reply.syllables` | `{ kana, romaji }` per typed unit, e.g. `ちょ:cho`, `っ:t`, `と:to`, `ん:nn`, `ー:-` | on-screen keyboard, next-key highlight, hints |
| `choice` | `{ kana, options[{ text, meaning, correct, why }] }` | kanji / katakana picker |

## Checks

The converter stops with warnings (exit code 1) if:

- a reply's TYPING KEYS don't match the keys generated from its readings (a typo in the keys or a missing reading),
- a reply still has kanji without a reading, or
- a lesson doesn't have 10 exchanges.

Fix the text file and run it again.

## Engine notes

- Type `reply.syllables` in order. When the learner reaches the end of `choice.kana`, show the picker. After the correct pick, the reply shows `reply.text`.
- For ん, `"nn"` is in the data, but also accept a single `n` when the next key is a consonant other than n or y, or punctuation. That's what real Japanese keyboards do.
- `commonMistakes` entries look like `gomenne! → ごめんえ！ (ん before ね needs nn)`. The part before → is what a learner might type. Use it for tests.
