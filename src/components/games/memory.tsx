import { useMemo, useState } from "react";
import { playComplete, playCorrect, playFlip, playWrong } from "@/lib/audio";
import type { MemoryPair } from "@/lib/types";
import { starsFromScore } from "@/lib/content";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PlayFinish } from "./types";

type Card = { key: string; pairId: string; label: string };

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function MemoryPlay({
  pairs,
  onFinish,
}: {
  pairs: MemoryPair[];
  onFinish: (r: PlayFinish) => void;
}) {
  const deck = useMemo<Card[]>(() => {
    const doubled = pairs.flatMap((p) => [
      { key: `${p.id}-a`, pairId: p.id, label: p.label },
      { key: `${p.id}-b`, pairId: p.id, label: p.label },
    ]);
    return shuffle(doubled);
  }, [pairs]);

  const [open, setOpen] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(false);

  const done = matched.length === pairs.length;
  const ideal = pairs.length;
  const score = Math.max(0, ideal * 2 - Math.max(0, moves - ideal));
  const maxScore = ideal * 2;

  function flip(key: string, pairId: string) {
    if (busy || open.includes(key) || matched.includes(pairId)) return;
    playFlip();
    if (open.length === 0) {
      setOpen([key]);
      return;
    }
    if (open.length === 1) {
      const first = deck.find((c) => c.key === open[0]);
      const nextOpen = [open[0], key];
      setOpen(nextOpen);
      setMoves((m) => m + 1);
      if (first && first.pairId === pairId) {
        playCorrect();
        setMatched((m) => [...m, pairId]);
        setOpen([]);
        if (matched.length + 1 === pairs.length) playComplete();
      } else {
        playWrong();
        setBusy(true);
        window.setTimeout(() => {
          setOpen([]);
          setBusy(false);
        }, 700);
      }
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between text-sm text-muted">
        <span className="tabular-nums">{moves} moves</span>
        <span className="tabular-nums">
          {matched.length} / {pairs.length} pairs
        </span>
      </div>
      <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
        {deck.map((card) => {
          const face = open.includes(card.key) || matched.includes(card.pairId);
          return (
            <li key={card.key}>
              <button
                type="button"
                onClick={() => flip(card.key, card.pairId)}
                disabled={face || busy}
                className={cn(
                  "flex aspect-square w-full items-center justify-center rounded-lg p-2 text-center text-sm font-medium transition-[transform,background-color] duration-200",
                  face
                    ? "bg-paper text-ink shadow-card"
                    : "bg-peacock text-peacock-fg shadow-card active:scale-[0.96]",
                  matched.includes(card.pairId) && "bg-leaf/15 text-leaf",
                )}
              >
                {face ? card.label : ""}
              </button>
            </li>
          );
        })}
      </ul>
      {done && (
        <Button
          size="lg"
          className="w-full"
          onClick={() =>
            onFinish({
              score,
              maxScore,
              stars: starsFromScore(score, maxScore),
            })
          }
        >
          Collect stars
        </Button>
      )}
    </div>
  );
}
