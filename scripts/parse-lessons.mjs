#!/usr/bin/env node
/**
 * Typpi lesson converter: lesson .txt files (Lesson Writing Guide template) → JSON.
 *
 *   node scripts/parse-lessons.mjs content/lessons/*.txt --out src/content/lessons
 *
 * - section-N-lesson-M.txt → section-N-lesson-M.json (a Lesson)
 * - section-N-review.txt   → section-N-review.json   (a SectionReview)
 *
 * Besides copying the fields, it derives what the lesson engine needs:
 * - `segments`: the message split into { text, ruby? } using READINGS (for furigana)
 * - `kana`: the full kana reading of the reply
 * - `syllables`: the reply split into typed units { kana, romaji } (ん = "nn", っ doubles, ー = "-")
 * and checks that the syllables join up to TYPING KEYS. Problems are printed as warnings
 * and the run exits with code 1, so content mistakes are caught before they ship.
 *
 * No dependencies – plain Node 18+.
 */
import fs from "node:fs";
import path from "node:path";

/* ------------------------------------------------------------------ kana → keys */
const T = {
  きゃ:"kya",きゅ:"kyu",きょ:"kyo",しゃ:"sha",しゅ:"shu",しょ:"sho",ちゃ:"cha",ちゅ:"chu",ちょ:"cho",にゃ:"nya",にゅ:"nyu",にょ:"nyo",
  ひゃ:"hya",ひゅ:"hyu",ひょ:"hyo",みゃ:"mya",みゅ:"myu",みょ:"myo",りゃ:"rya",りゅ:"ryu",りょ:"ryo",ぎゃ:"gya",ぎゅ:"gyu",ぎょ:"gyo",
  じゃ:"ja",じゅ:"ju",じょ:"jo",びゃ:"bya",びゅ:"byu",びょ:"byo",ぴゃ:"pya",ぴゅ:"pyu",ぴょ:"pyo",
  てぃ:"thi",でぃ:"dhi",ふぁ:"fa",ふぃ:"fi",ふぇ:"fe",ふぉ:"fo",うぃ:"wi",うぇ:"we",じぇ:"je",ちぇ:"che",しぇ:"she",
  あ:"a",い:"i",う:"u",え:"e",お:"o",か:"ka",き:"ki",く:"ku",け:"ke",こ:"ko",さ:"sa",し:"shi",す:"su",せ:"se",そ:"so",
  た:"ta",ち:"chi",つ:"tsu",て:"te",と:"to",な:"na",に:"ni",ぬ:"nu",ね:"ne",の:"no",は:"ha",ひ:"hi",ふ:"fu",へ:"he",ほ:"ho",
  ま:"ma",み:"mi",む:"mu",め:"me",も:"mo",や:"ya",ゆ:"yu",よ:"yo",ら:"ra",り:"ri",る:"ru",れ:"re",ろ:"ro",わ:"wa",を:"wo",ん:"nn",
  が:"ga",ぎ:"gi",ぐ:"gu",げ:"ge",ご:"go",ざ:"za",じ:"ji",ず:"zu",ぜ:"ze",ぞ:"zo",だ:"da",ぢ:"di",づ:"du",で:"de",ど:"do",
  ば:"ba",び:"bi",ぶ:"bu",べ:"be",ぼ:"bo",ぱ:"pa",ぴ:"pi",ぷ:"pu",ぺ:"pe",ぽ:"po",
  ぁ:"la",ぃ:"li",ぅ:"lu",ぇ:"le",ぉ:"lo",ゃ:"lya",ゅ:"lyu",ょ:"lyo",
  ー:"-","。":".","、":",","？":"?","！":"!","「":"[","」":"]","・":"/","〜":"~",
};
const toHira = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

/** Split kana into typed units. Keeps the original (katakana) text for display. */
function syllabify(kana) {
  const out = [];
  const chars = [...kana].filter((c) => c !== " " && c !== "　");
  for (let i = 0; i < chars.length; ) {
    const two = toHira(chars[i] + (chars[i + 1] ?? ""));
    const one = toHira(chars[i]);
    if (one === "っ") {
      // small っ: double the first letter of the next unit
      const nextTwo = toHira((chars[i + 1] ?? "") + (chars[i + 2] ?? ""));
      const next = T[nextTwo] ?? T[toHira(chars[i + 1] ?? "")] ?? "";
      out.push({ kana: chars[i], romaji: next ? next[0] : "ltu" });
      i += 1;
    } else if (chars[i + 1] !== undefined && T[two]) {
      out.push({ kana: chars[i] + chars[i + 1], romaji: T[two] });
      i += 2;
    } else if (T[one] !== undefined) {
      out.push({ kana: chars[i], romaji: T[one] });
      i += 1;
    } else {
      out.push({ kana: chars[i], romaji: chars[i] }); // digits, latin letters
      i += 1;
    }
  }
  return out;
}

/* ------------------------------------------------------------------ readings */
/** "今日 = きょう, 何時 = なんじ" → [["今日","きょう"], ...] ("none" → []) */
function parseReadings(s) {
  if (!s || /^none$/i.test(s.trim()) || s.trim() === "—") return [];
  return s.split(/,\s*/).map((p) => p.split(/\s*=\s*/)).filter((p) => p.length === 2 && p[0] && p[1]);
}
/** Split text into { text, ruby? } using the readings, left to right. */
function segment(text, readings) {
  const segs = [];
  let rest = text;
  for (const [w, r] of readings) {
    const i = rest.indexOf(w);
    if (i < 0) continue;
    if (i > 0) segs.push({ text: rest.slice(0, i) });
    segs.push({ text: w, ruby: r });
    rest = rest.slice(i + w.length);
  }
  if (rest) segs.push({ text: rest });
  return segs;
}
const segmentsToKana = (segs) => segs.map((s) => s.ruby ?? s.text).join("");

/* ------------------------------------------------------------------ text template */
const SEP = /^[─═]{8,}$/m;
function fields(block) {
  // "KEY: value" lines; ✔/✘ lines and continuation lines attach to the previous key
  const map = {}; let last = null;
  for (const raw of block.split("\n")) {
    const line = raw.trimEnd();
    const m = line.match(/^([A-Z][A-Z0-9 /]+?):\s?(.*)$/);
    if (m) { last = m[1].trim(); map[last] = m[2].trim(); }
    else if (last && line.trim()) map[last] += "\n" + line.trim();
  }
  return map;
}
const none = (v) => (!v || /^none$/i.test(v.trim()) ? null : v.trim());
const list = (v, sep = /\s+\/\s+/) => (none(v) ? v.split(sep).map((x) => x.trim()).filter(Boolean) : []);

/** Learner-facing English → `{ en }` for now; other locales fill in later. */
function L(en) {
  return en == null || en === "" ? en : { en };
}

function parseReact(v) {
  if (!none(v)) return null;
  const parts = v.split(/\s+\/\s+/);
  return parts.length >= 3
    ? { text: parts[0], romaji: parts[1], translation: L(parts.slice(2).join(" / ")) }
    : { text: v.trim() };
}
function parseChoice(v) {
  if (!none(v)) return null;
  const lines = v.split("\n");
  const kana = (lines[0].match(/\((.+?)\)/) ?? [])[1] ?? "";
  const options = lines.slice(1).filter((l) => /^[✔✘]/.test(l)).map((l) => {
    const correct = l.startsWith("✔");
    const parts = l.slice(1).trim().split(/\s+—\s+/);
    return { text: parts[0], meaning: parts.length > 2 ? parts[1] : correct ? parts[1] ?? "" : "", why: correct ? undefined : parts[parts.length > 2 ? 2 : 1], correct };
  });
  return { kana, options };
}
function parseWords(v) {
  // "元気 (げんき) = fine, well · ひま = free" → [{ text, reading?, meaning }]
  if (!none(v)) return [];
  return v.split(/\s+·\s+/).map((w) => {
    const m = w.match(/^(.+?)(?:\s*\((.+?)\))?\s*=\s*(.+)$/);
    return m ? { text: m[1].trim(), reading: m[2]?.trim(), meaning: m[3].trim() } : { text: w.trim() };
  });
}
function parseQuiz(f) {
  const wrong = ["WRONG 1", "WRONG 2"].filter((k) => f[k]).map((k) => {
    const [text, ...why] = f[k].split(/\s+—\s+/);
    return { text: text.trim(), why: why.join(" — ").trim() || undefined };
  });
  return {
    type: f["TYPE"], question: f["QUESTION"], correct: f["CORRECT"], wrong,
    explanation: none(f["EXPLANATION"]), fromLesson: f["FROM LESSON"] ? Number(f["FROM LESSON"]) : undefined,
  };
}

const warnings = [];
function parseLesson(txt, file) {
  const blocks = txt.split(SEP).map((b) => b.trim()).filter(Boolean);
  const head = fields(blocks[0]);
  const [lessonNo, ...titleParts] = (head["LESSON"] ?? "").split("·").map((s) => s.trim());
  const sectionNo = Number((path.basename(file).match(/section-(\d+)/) ?? [])[1]);
  const exchanges = []; const quiz = [];

  for (const b of blocks.slice(1)) {
    // a block can hold an exchange and/or quiz questions
    const parts = b.split(/\n(?=QUIZ QUESTION \d+)/);
    for (const part of parts) {
      if (/^EXCHANGE \d+/.test(part)) {
        const n = Number(part.match(/^EXCHANGE (\d+)/)[1]);
        const f = fields(part.replace(/^EXCHANGE \d+\n/, ""));
        const cSegs = segment(f["CHARACTER SAYS"], parseReadings(f["READINGS"]));
        const rSegs = segment(f["LEARNER REPLY"], parseReadings(f["REPLY READINGS"]));
        const kana = segmentsToKana(rSegs);
        const syllables = syllabify(kana);
        const keys = f["TYPING KEYS"];
        const joined = syllables.map((s) => s.romaji).join("");
        const keysCheck = keys?.replace(/\s+\(.*?\)/g, "").replace(/,\s*then\s*/g, "");
        if (keys && joined !== keysCheck)
          warnings.push(`${path.basename(file)} exchange ${n}: TYPING KEYS "${keys}" ≠ generated "${joined}" (from kana ${kana})`);
        if (/[一-鿿]/.test(kana))
          warnings.push(`${path.basename(file)} exchange ${n}: reply kanji without a reading → ${kana}`);
        const [tag, ...note] = (f["NEW / REVIEW"] ?? "").split(/\s+(?=\()/);
        exchanges.push({
          id: n,
          character: { text: f["CHARACTER SAYS"], segments: cSegs, romaji: f["ROMAJI"], translation: L(f["TRANSLATION"]) },
          guidance: L(f["LEARNER GUIDANCE"]),
          reply: {
            text: f["LEARNER REPLY"], segments: rSegs, kana, romaji: f["REPLY ROMAJI"], keys, syllables,
            translation: L(f["REPLY TRANSLATION"]),
          },
          alsoAccept: list(f["ALSO ACCEPT"]),
          choice: parseChoice(f["KANJI CHOICE"]),
          commonMistakes: list(f["COMMON MISTAKES"], /\s+·\s+/),
          tag: tag?.trim() || "NEW", tagNote: note.join(" ").replace(/^\(|\)$/g, "") || undefined,
          react: parseReact(f["CHARACTER REACTS"]),
        });
      } else if (/^QUIZ QUESTION/.test(part)) {
        for (const q of part.split(/\n(?=QUIZ QUESTION \d+)/)) quiz.push(parseQuiz(fields(q.replace(/^QUIZ QUESTION \d+\n/, ""))));
      }
    }
  }
  if (exchanges.length !== 10) warnings.push(`${path.basename(file)}: ${exchanges.length} exchanges (expected 10)`);
  return {
    section: { number: sectionNo, title: head["SECTION"] },
    lesson: { number: Number(lessonNo), title: titleParts.join("·").trim() },
    description: head["DESCRIPTION"], taskGoal: head["TASK GOAL"],
    newWords: parseWords(head["NEW WORDS"]), reviewWords: head["REVIEW WORDS"],
    hanaTip: head["HANA TIP"], cultureTip: head["CULTURE TIP"],
    saveToPhrases: (head["SAVE TO PHRASES"] ?? "").split(/,\s*/).map(Number).filter(Boolean),
    exchanges, quiz,
  };
}

function parseReview(txt, file) {
  const blocks = txt.split(SEP).map((b) => b.trim()).filter(Boolean);
  const head = fields(blocks[0]);
  const quiz = []; let typed = null;
  for (const b of blocks) {
    for (const q of b.split(/\n(?=QUIZ QUESTION \d+)/)) if (/^QUIZ QUESTION/.test(q)) quiz.push(parseQuiz(fields(q.replace(/^QUIZ QUESTION \d+\n/, ""))));
    if (/^TYPED MESSAGE/.test(b)) {
      const f = fields(b.replace(/^TYPED MESSAGE.*\n/, ""));
      const segs = segment(f["ANSWER"], parseReadings(f["READINGS"]));
      const kana = segmentsToKana(segs);
      typed = { prompt: f["ENGLISH PROMPT"], answer: f["ANSWER"], segments: segs, kana, romaji: f["ROMAJI"], keys: f["TYPING KEYS"],
        syllables: syllabify(kana), translation: L(f["TRANSLATION"]), alsoAccept: list(f["ALSO ACCEPT"]), check: f["CHECK"] };
      if (typed.keys && typed.syllables.map((s) => s.romaji).join("") !== typed.keys)
        warnings.push(`${path.basename(file)} typed message: TYPING KEYS ≠ generated`);
    }
  }
  return { section: { number: Number((path.basename(file).match(/section-(\d+)/) ?? [])[1]), title: (head["SECTION REVIEW"] ?? "").split("·").pop().trim() }, quiz, typedMessage: typed };
}

/* ------------------------------------------------------------------ CLI */
const args = process.argv.slice(2);
const outIdx = args.indexOf("--out");
const outDir = outIdx >= 0 ? args[outIdx + 1] : "src/content/lessons";
const files = args.filter((a, i) => a !== "--out" && i !== outIdx + 1);
if (!files.length) { console.error("Usage: node scripts/parse-lessons.mjs <files.txt…> --out <dir>"); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });
for (const file of files) {
  const txt = fs.readFileSync(file, "utf8");
  const data = /-review\.txt$/.test(file) ? parseReview(txt, file) : parseLesson(txt, file);
  const out = path.join(outDir, path.basename(file).replace(/\.txt$/, ".json"));
  fs.writeFileSync(out, JSON.stringify(data, null, 2) + "\n");
  console.log("✓", out);
}
if (warnings.length) { console.warn("\nWarnings:\n- " + warnings.join("\n- ")); process.exit(1); }
