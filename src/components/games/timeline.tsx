import { useMemo, useState } from "react";
import { playComplete, playCorrect, playWrong } from "@/lib/audio";
import type { TimelineEvent } from "@/lib/types";
import { starsFromScore } from "@/lib/content";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PlayFinish } from "./types";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function TimelinePlay({
  intro,
  events,
  onFinish,
}: {
  intro: string;
  events: TimelineEvent[];
  onFinish: (r: PlayFinish) => void;
}) {
  const pool = useMemo(() => shuffle(events), [events]);
  const [picked, setPicked] = useState<TimelineEvent[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const nextExpected = events[picked.length];

  function tap(ev: TimelineEvent) {
    if (picked.find((p) => p.id === ev.id)) return;
    if (ev.id === nextExpected.id) {
      playCorrect();
      const next = [...picked, ev];
      setPicked(next);
      setWrong(null);
      if (next.length === events.length) playComplete();
    } else {
      playWrong();
      setWrong(ev.id);
      setMistakes((m) => m + 1);
      window.setTimeout(() => setWrong(null), 450);
    }
  }

  const done = picked.length === events.length;
  // A wrong tap doesn't block progress (the correct next event is still required),
  // so score the run by how many mistakes it took, not just by finishing.
  const score = Math.max(0, events.length - mistakes);
  const max = events.length;

  return (
    <div className="flex flex-col gap-5">
      <p className="text-base text-muted">{intro}</p>
      <ol className="flex min-h-16 flex-col gap-2">
        {picked.map((ev, i) => (
          <li
            key={ev.id}
            className="flex items-center justify-between rounded-lg bg-leaf/12 px-4 py-3"
          >
            <span className="text-sm font-medium">
              {i + 1}. {ev.label}
            </span>
            <span className="text-sm tabular-nums text-muted">{ev.year}</span>
          </li>
        ))}
      </ol>
      <div className="grid gap-2">
        {pool.map((ev) => {
          const used = picked.some((p) => p.id === ev.id);
          return (
            <button
              key={ev.id}
              type="button"
              disabled={used || done}
              onClick={() => tap(ev)}
              className={cn(
                "min-h-12 rounded-lg bg-paper px-4 py-3 text-left text-sm font-medium shadow-card transition-transform duration-150 active:scale-[0.98] disabled:opacity-40",
                wrong === ev.id && "bg-clay/12 ring-2 ring-clay",
              )}
            >
              {ev.label}
            </button>
          );
        })}
      </div>
      {done && (
        <Button
          size="lg"
          className="w-full"
          onClick={() =>
            onFinish({
              score,
              maxScore: max,
              stars: starsFromScore(score, max),
            })
          }
        >
          Collect stars
        </Button>
      )}
    </div>
  );
}
