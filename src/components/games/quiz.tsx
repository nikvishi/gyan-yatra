import { useEffect, useRef, useState } from "react";
import { Check, ChevronRight, Lightbulb, Volume2, X } from "lucide-react";
import type { AgeGroup, QuizQuestion } from "@/lib/types";
import { starsFromScore } from "@/lib/content";
import { playCorrect, playWrong } from "@/lib/audio";
import { hapticError, hapticSuccess } from "@/lib/haptics";
import { speak, speakableQuestion, speechAvailable, stopSpeaking } from "@/lib/speech";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Confetti } from "@/components/confetti";
import { Burst } from "@/components/burst";
import { useLanguage, localize } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { PlayFinish } from "./types";

const STR = {
  correct: { en: "correct", hi: "सही" },
  wellSpotted: { en: "Well spotted.", hi: "बिल्कुल सही।" },
  notQuite: { en: "Not quite.", hi: "थोड़ा गलत।" },
  timeUp: { en: "Time's up!", hi: "समय समाप्त!" },
  seeResults: { en: "See results", hi: "परिणाम देखें" },
  next: { en: "Next", hi: "अगला" },
};

/**
 * Seconds per question, tuned by age — kept generous ("easy going") rather
 * than exam-tight, but still short enough to keep the pace moving.
 */
const AGE_TIMER: Record<AgeGroup, number> = {
  little: 25,
  seeker: 20,
  scholar: 17,
  youth: 14,
};

function shuffled<T>(items: T[]): T[] {
  const a = [...items];
  for (let k = a.length - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1));
    [a[k], a[j]] = [a[j], a[k]];
  }
  return a;
}

/** Same question, answer positions reordered — keeps Hindi choices aligned. */
function shuffleChoices(q: QuizQuestion): QuizQuestion {
  const hiAligned = !q.choicesHi || q.choicesHi.length === q.choices.length;
  if (!hiAligned) return q;
  const perm = shuffled(q.choices.map((_, k) => k));
  return {
    ...q,
    choices: perm.map((k) => q.choices[k]),
    choicesHi: q.choicesHi ? perm.map((k) => q.choicesHi![k]) : undefined,
    correctIndex: perm.indexOf(q.correctIndex),
  };
}

export function QuizPlay({
  questions,
  onFinish,
  age,
  onAnswer,
  shuffle = true,
}: {
  questions: QuizQuestion[];
  onFinish: (r: PlayFinish) => void;
  age?: AgeGroup;
  /** Reports each answer against the question's index in the original `questions` array. */
  onAnswer?: (index: number, correct: boolean) => void;
  shuffle?: boolean;
}) {
  // Built once per mount so re-renders never reshuffle mid-quiz. Question
  // ORDER is left as authored (topics are written easy-to-hard) — only the
  // answer positions within each question are shuffled, so memorizing "the
  // 2nd option" never works but the difficulty curve stays intact.
  const [deck] = useState(() => {
    const order = questions.map((_, k) => k);
    return order.map((idx) => ({
      idx,
      q: shuffle ? shuffleChoices(questions[idx]) : questions[idx],
    }));
  });
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [shake, setShake] = useState(0);
  const [score, setScore] = useState(0);
  const duration = age ? AGE_TIMER[age] : 18;
  const [timeLeft, setTimeLeft] = useState(duration);
  const lang = useLanguage();
  const q = deck[i]?.q;
  const last = i === deck.length - 1;
  const locked = picked !== null;
  const timedOut = picked === -1;
  const canSpeak = speechAvailable();
  const spokenRef = useRef(-1);

  function choose(idx: number) {
    if (locked) return;
    setPicked(idx);
    const correct = idx === q.correctIndex;
    onAnswer?.(deck[i].idx, correct);
    if (correct) {
      playCorrect();
      hapticSuccess();
      setScore((s) => s + 1);
    } else {
      playWrong();
      hapticError();
      setShake((s) => s + 1);
    }
  }

  // Countdown per question — auto-locks as "time's up" if nobody answers in time.
  useEffect(() => {
    setTimeLeft(duration);
  }, [i, duration]);

  useEffect(() => {
    if (locked) return;
    if (timeLeft <= 0) {
      setPicked(-1);
      onAnswer?.(deck[i].idx, false);
      playWrong();
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, locked]);

  // Reads the question and its options aloud automatically for little kids who
  // can't read yet; every age can replay it with the speaker button.
  useEffect(() => {
    if (age === "little" && canSpeak && spokenRef.current !== i) {
      spokenRef.current = i;
      const choices = lang === "hi" && q.choicesHi ? q.choicesHi : q.choices;
      const prompt = localize(lang, q.prompt, q.promptHi);
      speak(speakableQuestion(prompt, choices, lang), lang);
    }
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, age]);

  function readAloud() {
    const choices = lang === "hi" && q.choicesHi ? q.choicesHi : q.choices;
    const prompt = localize(lang, q.prompt, q.promptHi);
    speak(speakableQuestion(prompt, choices, lang), lang);
  }

  function next() {
    if (last) {
      onFinish({
        score,
        maxScore: deck.length,
        stars: starsFromScore(score, deck.length),
      });
      return;
    }
    setI((n) => n + 1);
    setPicked(null);
  }

  if (!q) return null;
  const ok = picked === q.correctIndex;
  const prompt = localize(lang, q.prompt, q.promptHi);
  const choices = lang === "hi" && q.choicesHi ? q.choicesHi : q.choices;
  const explain = localize(lang, q.explain, q.explainHi);
  const urgent = !locked && timeLeft <= 5;

  return (
    <div className="relative flex flex-col gap-5">
      {locked && ok && <Confetti />}
      <div className="flex items-center justify-between text-sm text-muted">
        <span className="tabular-nums">
          {i + 1} / {questions.length}
        </span>
        <div className="flex items-center gap-3">
          {canSpeak && (
            <button
              type="button"
              onClick={readAloud}
              aria-label="Read question aloud"
              className="kind-icon grid size-8 place-items-center rounded-full"
              style={{ "--kind-color": "var(--color-peacock)" } as React.CSSProperties}
            >
              <Volume2 className="size-4" />
            </button>
          )}
          <span
            className={cn(
              "tabular-nums font-semibold transition-colors",
              urgent ? "text-clay" : "text-muted",
            )}
          >
            {locked ? `${score} ${STR.correct[lang]}` : `⏱ ${timeLeft}s`}
          </span>
        </div>
      </div>
      <Progress value={((i + (locked ? 1 : 0)) / questions.length) * 100} />
      {!locked && (
        <div className="h-1 w-full overflow-hidden rounded-full bg-ink/8">
          <div
            className={cn("h-full rounded-full transition-[width] duration-1000 ease-linear", urgent ? "bg-clay" : "bg-saffron")}
            style={{ width: `${(timeLeft / duration) * 100}%` }}
          />
        </div>
      )}
      {q.image && (
        <div className="overflow-hidden rounded-xl shadow-card">
          <img src={q.image} alt="" className="aspect-[4/3] w-full object-cover" />
        </div>
      )}
      <h2 className="font-display text-2xl font-semibold leading-snug whitespace-pre-line">
        {prompt}
      </h2>
      {q.hint && !locked && (
        <p className="flex items-start gap-2 text-sm text-muted">
          <Lightbulb className="mt-0.5 size-4 shrink-0" />
          {q.hint}
        </p>
      )}
      <ul key={shake} className={cn("grid gap-2.5", picked !== null && !ok && "juice-shake")}>
        {choices.map((c, idx) => {
          const isCorrect = idx === q.correctIndex;
          const isPicked = idx === picked;
          return (
            <li key={`${i}-${c}`} className="relative">
              {locked && isPicked && isCorrect && <Burst count={12} />}
              <button
                type="button"
                onClick={() => choose(idx)}
                disabled={locked}
                className={cn(
                  "flex w-full min-h-14 items-center justify-between gap-3 rounded-lg bg-paper px-4 py-3 text-left text-base shadow-card transition-[transform,box-shadow,background-color] duration-150 active:scale-[0.96]",
                  !locked && "hover:shadow-lift",
                  locked && isCorrect && "juice-tada bg-leaf/12 ring-2 ring-leaf",
                  locked && isPicked && !isCorrect && "bg-clay/10 ring-2 ring-clay",
                )}
              >
                <span>{c}</span>
                {locked && isCorrect && <Check className="pop-in size-5 text-leaf" />}
                {locked && isPicked && !isCorrect && <X className="pop-in size-5 text-clay" />}
              </button>
            </li>
          );
        })}
      </ul>
      {locked && (
        <div
          className={cn(
            "rounded-lg px-4 py-3 text-sm",
            ok ? "bg-leaf/10 text-leaf" : "bg-clay/10 text-clay",
          )}
        >
          <p className="font-medium">
            {timedOut ? STR.timeUp[lang] : ok ? STR.wellSpotted[lang] : STR.notQuite[lang]}
          </p>
          <p className="mt-1 text-ink">{explain}</p>
        </div>
      )}
      {locked && (
        <Button size="lg" className="w-full" onClick={next}>
          {last ? STR.seeResults[lang] : STR.next[lang]}
          <ChevronRight className="size-4" />
        </Button>
      )}
    </div>
  );
}
