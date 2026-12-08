"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { AppRail } from "@/components/app/app-rail";
import { ChatList } from "@/components/lesson/chat-list";
import {
  ActionButton,
  HintButton,
  KanjiPicker,
  Keyboard,
  KeyCap,
  RomajiBar,
  TaskCard,
  type KeyState,
} from "@/components/lesson/composer";
import { LanguageNotice } from "@/components/language/language-notice";
import { LessonHeader } from "@/components/lesson/lesson-header";
import {
  CharacterMessage,
  DraftBubble,
  HintMessage,
  SentBubble,
  TaskBubble,
  TypingMessage,
} from "@/components/lesson/messages";
import { useLocale } from "@/components/i18n/locale-provider";
import { track } from "@/lib/analytics";
import { characters, type Character } from "@/lib/characters";
import type { Exchange, Lesson, Syllable } from "@/content/lessons/types";
import { resolveLesson } from "@/lib/lesson-locale";
import type { KanjiOption } from "@/lib/lesson";
import { cn } from "@/lib/utils";

type Phase = "typing" | "choice" | "sent";

const ALTERNATES: Record<string, string[]> = {
  shi: ["si"],
  si: ["shi"],
  chi: ["ti"],
  ti: ["chi"],
  tsu: ["tu"],
  tu: ["tsu"],
  fu: ["hu"],
  hu: ["fu"],
  ji: ["zi"],
  zi: ["ji"],
  sha: ["sya"],
  sya: ["sha"],
  shu: ["syu"],
  syu: ["shu"],
  sho: ["syo"],
  syo: ["sho"],
  cha: ["tya"],
  tya: ["cha"],
  chu: ["tyu"],
  tyu: ["chu"],
  cho: ["tyo"],
  tyo: ["cho"],
  ja: ["zya", "jya"],
  zya: ["ja", "jya"],
  jya: ["ja", "zya"],
  ju: ["zyu", "jyu"],
  zyu: ["ju", "jyu"],
  jyu: ["ju", "zyu"],
  jo: ["zyo", "jyo"],
  zyo: ["jo", "jyo"],
  jyo: ["jo", "zyo"],
};

function partnerFor(lesson: Lesson): Character {
  if (lesson.section.number === 1) return characters.renFriend;
  return characters.yuki;
}

/** Katakana and hiragana count as the same sound, so ランチ matches a choice written らんち. */
function foldKana(text: string) {
  return [...text]
    .map((char) => {
      const code = char.codePointAt(0) ?? 0;
      return code >= 0x30a1 && code <= 0x30f6
        ? String.fromCodePoint(code - 0x60)
        : char;
    })
    .join("");
}

function allowsSingleN(next?: Syllable) {
  if (!next) return true;
  const head = next.romaji[0] ?? "";
  if ("!?,.".includes(head)) return true;
  if ("aeiou".includes(head) || head === "n" || head === "y") return false;
  return true;
}

function spellings(syllable: Syllable, next?: Syllable) {
  const list = [syllable.romaji, ...(ALTERNATES[syllable.romaji] ?? [])];
  if (syllable.romaji === "nn" && allowsSingleN(next)) list.push("n");
  return list;
}

type Played = {
  id: number;
  lines: Exchange["character"]["segments"][];
  romaji: string;
  translation: string;
  reply: string;
  react: { text: string; romaji?: string; translation?: string } | null;
};

/** Plays every exchange of a JSON lesson. `/lesson` opens section 1, lesson 1. */
export function LessonPlayer({
  lesson: rawLesson,
  onFinish,
}: {
  lesson: Lesson;
  onFinish?: (xp: number) => void;
}) {
  const router = useRouter();
  const { locale } = useLocale();
  const lesson = useMemo(
    () => resolveLesson(rawLesson, locale),
    [rawLesson, locale],
  );
  const partner = partnerFor(lesson);
  const hana = characters.hana;
  const total = lesson.exchanges.length;
  const isReview = lesson.lesson.number === 0;
  const [index, setIndex] = useState(0);
  const [history, setHistory] = useState<Played[]>([]);
  const [xp, setXp] = useState(0);
  const [translations, setTranslations] = useState(true);
  const step = useRef(0);
  const started = useRef(false);
  const keyed = useRef(false);
  const exchange = lesson.exchanges[index];

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    track("lesson_start", {
      section: lesson.section.number,
      lesson: lesson.lesson.number,
    });
  }, [lesson.section.number, lesson.lesson.number]);

  const advance = (played: Played, gained: number) => {
    if (step.current !== index) return;
    step.current = index + 1;
    track("exchange_complete", {
      n: index + 1,
      section: lesson.section.number,
      lesson: lesson.lesson.number,
    });
    setHistory((items) => [...items, played]);
    setXp((value) => value + gained);
    if (index + 1 >= total) {
      track("lesson_complete", {
        section: lesson.section.number,
        lesson: lesson.lesson.number,
      });
      if (onFinish) {
        onFinish(xp + gained);
      } else {
        const query = new URLSearchParams({
          section: String(lesson.section.number),
          lesson: String(lesson.lesson.number),
          xp: String(xp + gained),
        });
        router.push(`/lesson/complete?${query}`);
      }
    } else {
      setIndex((value) => value + 1);
    }
  };

  return (
    <div className="flex min-h-dvh bg-white md:min-h-screen">
      <div className="hidden md:contents">
        <AppRail active="chats" />
      </div>
      <ChatList
        unit={`Section ${lesson.section.number}`}
        unitTitle={lesson.section.title}
        scenarioProgress={
          isReview
            ? lesson.lesson.title
            : `Lesson ${lesson.lesson.number} · ${lesson.lesson.title}`
        }
        activeName={partner.name}
        activeAvatar={partner.avatar ?? ""}
        activePreview={partner.role}
        progressLabel={`${index + 1}/${total}`}
      />
      <main className="flex h-dvh min-w-0 flex-1 flex-col md:h-screen">
        <LessonHeader
          name={partner.name}
          subtitle={`${partner.role} · ${lesson.section.title}`}
          avatar={partner.avatar ?? ""}
          step={index + 1}
          totalSteps={total}
          xp={xp}
          translations={translations}
          onToggleTranslations={() => setTranslations((value) => !value)}
        />
        <LanguageNotice />
        {exchange ? (
          <ExchangeTurn
            key={exchange.id}
            exchange={exchange}
            partner={partner}
            hana={hana}
            translations={translations}
            last={index + 1 === total}
            history={history}
            onFirstKeystroke={() => {
              if (keyed.current) return;
              keyed.current = true;
              track("first_keystroke", {
                section: lesson.section.number,
                lesson: lesson.lesson.number,
              });
            }}
            onAdvance={(gained) =>
              advance(
                {
                  id: exchange.id,
                  lines: [exchange.character.segments],
                  romaji: exchange.character.romaji,
                  translation: localizeDisplay(exchange.character.translation),
                  reply: exchange.reply.text,
                  react: exchange.react
                    ? {
                        ...exchange.react,
                        translation: exchange.react.translation
                          ? localizeDisplay(exchange.react.translation)
                          : undefined,
                      }
                    : null,
                },
                gained,
              )
            }
          />
        ) : null}
      </main>
    </div>
  );
}

/** After resolveLesson, LocalizedString fields are plain English/locale strings. */
function localizeDisplay(value: Exchange["character"]["translation"]): string {
  return typeof value === "string" ? value : value.en;
}

function ExchangeTurn({
  exchange,
  partner,
  hana,
  translations,
  last,
  history,
  onAdvance,
  onFirstKeystroke,
}: {
  exchange: Exchange;
  partner: Character;
  hana: Character;
  translations: boolean;
  last: boolean;
  history: Played[];
  onAdvance: (xp: number) => void;
  onFirstKeystroke: () => void;
}) {
  const syllables = exchange.reply.syllables;
  const [phase, setPhase] = useState<Phase>("typing");
  const [syl, setSyl] = useState(0);
  const [buf, setBuf] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [choiceDone, setChoiceDone] = useState(false);
  const [choiceFocus, setChoiceFocus] = useState(0);
  const [choiceWrong, setChoiceWrong] = useState<number | null>(null);
  const [hints, setHints] = useState(0);
  const [showReact, setShowReact] = useState(false);

  const handleHint = useCallback(() => {
    setHints((value) => {
      if (value >= 3) return value;
      track("hint_used", { n: value + 1, exchange: exchange.id });
      return value + 1;
    });
  }, [exchange.id]);

  const options: KanjiOption[] = (exchange.choice?.options ?? []).map(
    (option) => ({
      kanji: option.text,
      meaning: option.meaning,
      correct: option.correct,
      why: option.why,
    }),
  );
  const typedKana = syllables
    .slice(0, syl)
    .map((item) => item.kana)
    .join("");
  const current = syllables[syl];
  // const spells = current ? spellings(current, syllables[syl + 1]) : [];

  const spells = useMemo(
    () => (current ? spellings(current, syllables[syl + 1]) : []),
    [current, syllables, syl],
  );

  const expectedKey = current
    ? spells.find((item) => item.startsWith(buf) && item.length > buf.length)?.[
        buf.length
      ]
    : undefined;
  const earned = Math.max(0, 10 - hints * 2);

  const finishSyllable = useCallback(
    (nextSyl: number) => {
      const kana = syllables
        .slice(0, nextSyl)
        .map((item) => item.kana)
        .join("");
      setBuf("");
      setSyl(nextSyl);
      if (
        exchange.choice &&
        !choiceDone &&
        foldKana(kana).endsWith(foldKana(exchange.choice.kana))
      ) {
        setPhase("choice");
        setChoiceFocus(0);
        return;
      }
      if (nextSyl >= syllables.length) setPhase("sent");
    },
    [syllables, exchange.choice, choiceDone],
  );

  const typeKey = useCallback(
    (key: string) => {
      if (phase !== "typing" || !current || error) return;
      onFirstKeystroke();
      const next = buf + key;
      if (!spells.some((item) => item.startsWith(next))) {
        setError(key);
        return;
      }
      if (spells.some((item) => item === next)) finishSyllable(syl + 1);
      else setBuf(next);
    },
    [phase, current, error, buf, spells, finishSyllable, syl, onFirstKeystroke],
  );

  const choose = useCallback(
    (option: number) => {
      setChoiceFocus(option);
      if (options[option]?.correct) {
        setChoiceWrong(null);
        setChoiceDone(true);
        if (syl >= syllables.length) setPhase("sent");
        else setPhase("typing");
      } else {
        setChoiceWrong(option);
      }
    },
    [options, syl, syllables.length],
  );

  const onKey = useCallback(
    (key: string) => {
      if (phase === "typing") {
        if (key === "Backspace") {
          if (error) return setError(null);
          if (buf) return setBuf((value) => value.slice(0, -1));
          if (syl > 0) {
            setSyl((value) => value - 1);
            setBuf("");
          }
          return;
        }
        if (key === "Enter" && expectedKey && "!?,.".includes(expectedKey))
          return typeKey(expectedKey);
        if (key.length === 1) typeKey(key);
      } else if (phase === "choice") {
        if (/^[1-9]$/.test(key) && Number(key) <= options.length)
          choose(Number(key) - 1);
        else if (key === " " || key === "ArrowRight" || key === "ArrowDown") {
          setChoiceWrong(null);
          setChoiceFocus((value) => (value + 1) % options.length);
        } else if (key === "ArrowLeft" || key === "ArrowUp") {
          setChoiceWrong(null);
          setChoiceFocus(
            (value) => (value - 1 + options.length) % options.length,
          );
        } else if (key === "Enter") {
          if (choiceWrong !== null) setChoiceWrong(null);
          else choose(choiceFocus);
        } else if (key === "Escape") {
          setChoiceWrong(null);
          setChoiceDone(false);
          setPhase("typing");
          setSyl((value) => Math.max(0, value - 1));
        }
      }
    },
    [
      phase,
      error,
      buf,
      syl,
      expectedKey,
      typeKey,
      options.length,
      choose,
      choiceWrong,
      choiceFocus,
    ],
  );

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest('input, textarea, [contenteditable], [role="dialog"]'))
        return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Tab" && phase !== "sent") {
        event.preventDefault();
        handleHint();
        return;
      }
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const choiceKey =
        phase === "choice" && (/^[1-9]$/.test(key) || key === " ");
      if (
        /^[a-z!?.,-]$/.test(key) ||
        choiceKey ||
        [
          "Backspace",
          "Enter",
          "Escape",
          "ArrowLeft",
          "ArrowRight",
          "ArrowUp",
          "ArrowDown",
        ].includes(key)
      ) {
        if ((key === "Enter" || key === " ") && target.closest("button"))
          return;
        event.preventDefault();
        onKey(key);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onKey, phase, handleHint]);

  useEffect(() => {
    if (phase !== "sent") return;
    const timer = window.setTimeout(() => setShowReact(true), 700);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const keyStates = useMemo(() => {
    const states: Partial<Record<string, KeyState>> = {};
    if (phase === "typing" && expectedKey && /[a-z-]/i.test(expectedKey)) {
      states[expectedKey.toUpperCase()] = error ? "next" : "next";
      if (error) states[error.toUpperCase()] = "error";
    }
    if (phase === "choice") states.Enter = "next";
    return states;
  }, [phase, expectedKey, error]);

  const wrong = choiceWrong !== null ? options[choiceWrong] : null;

  const avatar = partner.avatar ?? "";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 md:px-8 md:py-6">
        <div className="mx-auto flex min-h-full w-full max-w-[760px] flex-col justify-end gap-4 md:gap-6">
          {history.map((item, itemIndex) => (
            <Fragment key={`${item.id}-${itemIndex}`}>
              <CharacterMessage
                avatar={avatar}
                name={partner.name}
                lines={item.lines}
                romaji={item.romaji}
                translation={item.translation}
                showTranslation={translations}
                withChips={false}
              />
              <SentBubble
                text={item.reply}
                sentAt=""
                stamp={["よく", "できた"]}
                xp={0}
                praise=""
              />
              {item.react ? (
                <CharacterMessage
                  avatar={avatar}
                  name={partner.name}
                  lines={[[{ text: item.react.text }]]}
                  romaji={item.react.romaji ?? ""}
                  translation={item.react.translation ?? ""}
                  showTranslation={translations}
                  withChips={false}
                />
              ) : null}
            </Fragment>
          ))}
          {exchange.character.segments.some((part) => part.text) ? (
            <CharacterMessage
              avatar={avatar}
              name={partner.name}
              lines={[exchange.character.segments]}
              romaji={exchange.character.romaji}
              translation={localizeDisplay(exchange.character.translation)}
              showTranslation={translations}
            />
          ) : null}
          <TaskBubble
            avatar={hana.avatar ?? ""}
            goal={localizeDisplay(exchange.guidance)}
            glossary={[]}
            xp={earned}
            done={phase === "sent"}
          />
          {phase === "sent" ? (
            <SentBubble
              text={exchange.reply.text}
              sentAt=""
              stamp={["よく", "できた"]}
              xp={earned}
              praise={localizeDisplay(exchange.reply.translation)}
            />
          ) : (
            <DraftBubble
              error={!!error || choiceWrong !== null}
              errorTip={
                error
                  ? `Press ${(expectedKey ?? "").toUpperCase()} – not ${error.toUpperCase()}.`
                  : wrong?.why
              }
              onRetry={
                error
                  ? () => setError(null)
                  : wrong
                    ? () => setChoiceWrong(null)
                    : undefined
              }
            >
              <span
                lang="ja"
                className={
                  phase === "choice"
                    ? "underline decoration-text-primary underline-offset-[6px]"
                    : undefined
                }
              >
                {typedKana}
              </span>
              {phase === "typing" ? (
                <>
                  <span
                    aria-hidden
                    className="mx-px inline-block h-5 w-0.5 translate-y-[3px] animate-pulse bg-action-accent"
                  />
                  {syllables.slice(syl).map((item, itemIndex) => (
                    <span
                      key={itemIndex}
                      lang="ja"
                      className={cn(
                        "text-slate-400",
                        itemIndex === 0 &&
                          !error &&
                          "underline decoration-action-accent decoration-2 underline-offset-[6px]",
                      )}
                    >
                      {item.kana}
                    </span>
                  ))}
                </>
              ) : null}
            </DraftBubble>
          )}
          {phase !== "sent" && hints > 0 && current ? (
            <HintMessage
              avatar={hana.avatar ?? ""}
              index={hints}
              max={3}
              cost={2}
            >
              The next sound is <span lang="ja">{current.kana}</span> — press{" "}
              {spells[0]}.
            </HintMessage>
          ) : null}
          {phase === "sent" && exchange.react && !showReact ? (
            <TypingMessage avatar={avatar} name={partner.name} />
          ) : null}
          {phase === "sent" && showReact && exchange.react ? (
            <CharacterMessage
              avatar={avatar}
              name={partner.name}
              lines={[[{ text: exchange.react.text }]]}
              romaji={exchange.react.romaji ?? ""}
              translation={localizeDisplay(exchange.react.translation ?? "")}
              showTranslation={translations}
              withChips={false}
            />
          ) : null}
        </div>
      </div>
      <footer className="border-t border-slate-200 bg-white px-3 pt-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:px-8 md:pt-[17px] md:pb-4">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-3">
          <TaskCard
            className="hidden md:flex"
            goal={localizeDisplay(exchange.guidance)}
            glossary={[]}
            xp={earned}
            hintCost={2}
            done={phase === "sent"}
          />
          {phase === "sent" && (showReact || !exchange.react) ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onAdvance(earned)}
                className="flex h-12 w-full items-center justify-center gap-1.5 rounded-2xl bg-brand-primary font-display text-sm font-semibold text-white outline-none hover:bg-brand-primary/90 focus-visible:ring-2 focus-visible:ring-ring md:h-11 md:w-28"
              >
                {last ? "Finish" : "Next"}
                <ArrowRight className="size-4" aria-hidden />
              </button>
            </div>
          ) : phase !== "sent" ? (
            <>
              <div className="flex items-center gap-3">
                <RomajiBar
                  error={!!error || choiceWrong !== null}
                  helper={
                    phase === "choice"
                      ? "Pick a word · Esc to edit"
                      : error
                        ? "Backspace to fix · Tab for hint"
                        : "Finish typing to send · Tab for hint"
                  }
                >
                  {syllables.map((item, itemIndex) => (
                    <Fragment key={itemIndex}>
                      {itemIndex > 0 ? (
                        <span className="text-slate-400">·</span>
                      ) : null}
                      <span
                        className={
                          itemIndex < syl
                            ? "font-bold text-text-primary"
                            : itemIndex === syl
                              ? "text-action-accent"
                              : "text-slate-400"
                        }
                      >
                        {itemIndex === syl
                          ? `${buf}${item.romaji.slice(buf.length)}`
                          : item.romaji}
                      </span>
                    </Fragment>
                  ))}
                </RomajiBar>
                <HintButton
                  used={hints}
                  max={3}
                  onClick={handleHint}
                  className="hidden md:flex"
                />
                <ActionButton
                  label="Send"
                  enabled={phase === "choice" && choiceWrong === null}
                  onClick={() => choose(choiceFocus)}
                  className="hidden md:flex"
                />
              </div>
              {phase === "choice" ? (
                <KanjiPicker
                  kana={exchange.choice?.kana ?? ""}
                  options={options}
                  focused={choiceFocus}
                  wrong={choiceWrong}
                  onFocusOption={(option) =>
                    choiceWrong === null && setChoiceFocus(option)
                  }
                  onChoose={choose}
                />
              ) : null}
              {expectedKey && "!?,.".includes(expectedKey) ? (
                <button
                  type="button"
                  onClick={() => typeKey(expectedKey)}
                  className="mx-auto rounded-full border border-line bg-white px-3 py-1 font-display text-[13px] font-semibold text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Type {expectedKey}
                </button>
              ) : (
                <p className="text-center font-display text-[13px] leading-4 font-medium text-text-secondary md:hidden">
                  {expectedKey ? (
                    <>
                      Press <KeyCap>{expectedKey.toUpperCase()}</KeyCap>
                    </>
                  ) : phase === "choice" ? (
                    "Press Enter"
                  ) : null}
                </p>
              )}
              <Keyboard
                keyStates={keyStates}
                onKey={onKey}
                guidance={
                  expectedKey ? (
                    <>
                      Press <KeyCap>{expectedKey.toUpperCase()}</KeyCap> on your
                      keyboard or tap above
                    </>
                  ) : undefined
                }
              />
            </>
          ) : null}
        </div>
      </footer>
    </div>
  );
}
