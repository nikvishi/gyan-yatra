import { useEffect, useRef, useState } from "react";
import { Music4, Play } from "lucide-react";
import { Confetti } from "@/components/confetti";
import type { AgeGroup } from "@/lib/types";
import { starsFromScore } from "@/lib/content";
import { playComplete, playNote, playWrong, type SwarNote } from "@/lib/audio";
import { hapticError, hapticTap, hapticWin } from "@/lib/haptics";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PlayFinish } from "./types";

const PADS: { note: SwarNote; label: string; labelHi: string; color: string }[] = [
  { note: "sa", label: "Sa", labelHi: "सा", color: "bg-saffron" },
  { note: "re", label: "Re", labelHi: "रे", color: "bg-marigold" },
  { note: "ga", label: "Ga", labelHi: "ग", color: "bg-leaf" },
  { note: "ma", label: "Ma", labelHi: "म", color: "bg-peacock" },
  { note: "pa", label: "Pa", labelHi: "प", color: "bg-clay" },
  { note: "dha", label: "Dha", labelHi: "ध", color: "bg-saffron" },
];

const ROUNDS_BY_AGE: Record<AgeGroup, number> = { little: 5, seeker: 6, scholar: 7, youth: 8 };
const PADS_BY_AGE: Record<AgeGroup, number> = { little: 4, seeker: 5, scholar: 6, youth: 6 };

type Phase = "idle" | "showing" | "listening" | "done";

export function RaagPlay({ age, onFinish }: { age: AgeGroup; onFinish: (r: PlayFinish) => void }) {
  const padCount = PADS_BY_AGE[age];
  const pads = PADS.slice(0, padCount);
  const totalRounds = ROUNDS_BY_AGE[age];
  const [sequence, setSequence] = useState<number[]>([]);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [litIndex, setLitIndex] = useState<number | null>(null);
  const [userStep, setUserStep] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [shakeTick, setShakeTick] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function grow() {
    const next = [...sequence, Math.floor(Math.random() * padCount)];
    setSequence(next);
    setRound((r) => r + 1);
    setUserStep(0);
    setPhase("showing");
    timers.current.forEach(clearTimeout);
    timers.current = [];
    next.forEach((padIdx, i) => {
      const t1 = window.setTimeout(() => {
        setLitIndex(padIdx);
        playNote(pads[padIdx].note);
      }, i * 620);
      const t2 = window.setTimeout(() => setLitIndex(null), i * 620 + 380);
      timers.current.push(t1, t2);
    });
    const tEnd = window.setTimeout(() => setPhase("listening"), next.length * 620);
    timers.current.push(tEnd);
  }

  function tap(padIdx: number) {
    if (phase !== "listening") return;
    playNote(pads[padIdx].note, 0.2);
    hapticTap();
    setLitIndex(padIdx);
    window.setTimeout(() => setLitIndex(null), 160);
    if (sequence[userStep] !== padIdx) {
      playWrong();
      hapticError();
      setShakeTick((s) => s + 1);
      setMistakes((m) => m + 1);
      setPhase("showing");
      window.setTimeout(() => grow(), 500);
      return;
    }
    const nextStep = userStep + 1;
    if (nextStep === sequence.length) {
      if (round >= totalRounds) {
        setPhase("done");
        playComplete();
        hapticWin();
      } else {
        window.setTimeout(() => grow(), 500);
      }
      return;
    }
    setUserStep(nextStep);
  }

  const score = Math.max(0, round * 12 - mistakes * 4);
  const max = totalRounds * 12;

  return (
    <div className="relative flex flex-col gap-4">
      {phase === "done" && <Confetti count={40} />}
      <p className="text-sm text-muted">
        Watch the swar light up, then tap the pads back in the same order. Each round adds one more note.
      </p>
      <div className="mx-auto flex w-full max-w-sm items-center justify-between rounded-xl bg-paper px-4 py-2 shadow-card">
        <span className="flex items-center gap-1.5 text-sm font-medium">
          <Music4 className="size-4 text-peacock" />
          Round {Math.min(round, totalRounds)}/{totalRounds}
        </span>
        <span className="text-sm tabular-nums text-muted">Slips {mistakes}</span>
      </div>
      <div
        key={shakeTick}
        className={cn(
          "mx-auto grid w-full max-w-sm gap-2.5",
          phase === "showing" && shakeTick > 0 && "juice-shake",
        )}
        style={{ gridTemplateColumns: `repeat(${padCount > 4 ? 3 : 2}, minmax(0, 1fr))` }}
      >
        {pads.map((p, i) => (
          <button
            key={p.note}
            type="button"
            disabled={phase !== "listening"}
            onClick={() => tap(i)}
            className={cn(
              "aspect-square rounded-2xl text-lg font-display font-semibold text-paper shadow-card transition-transform duration-100",
              p.color,
              litIndex === i ? "scale-90 brightness-125 ring-4 ring-paper" : "scale-100 active:scale-90",
              phase !== "listening" && "opacity-80",
            )}
          >
            {p.label}
          </button>
        ))}
      </div>
      <p className="text-center text-sm text-muted">
        {phase === "idle" && "Tap start when ready."}
        {phase === "showing" && "Listen carefully…"}
        {phase === "listening" && "Your turn — repeat it!"}
        {phase === "done" && "Vaah! Sequence complete."}
      </p>
      {phase === "idle" && (
        <Button size="lg" className="w-full" onClick={grow}>
          <Play className="size-4" />
          Start the raag
        </Button>
      )}
      {phase === "done" && (
        <Button
          size="lg"
          className="w-full"
          onClick={() => onFinish({ score, maxScore: max, stars: starsFromScore(score, max) })}
        >
          Collect stars
        </Button>
      )}
    </div>
  );
}
