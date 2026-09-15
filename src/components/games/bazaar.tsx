import { useMemo, useState } from "react";
import { Delete } from "lucide-react";
import type { BazaarLevel } from "@/lib/types";
import { starsFromScore } from "@/lib/content";
import { playComplete, playCorrect, playWrong } from "@/lib/audio";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { PlayFinish } from "./types";

const COINS = [1, 2, 5, 10, 20, 50, 100];

function dueOf(level: BazaarLevel): number {
  const sum = level.items.reduce((a, i) => a + i.price, 0);
  if (!level.discountPct) return sum;
  return Math.round((sum * (100 - level.discountPct)) / 100);
}

export function BazaarPlay({
  levels,
  onFinish,
}: {
  levels: BazaarLevel[];
  onFinish: (r: PlayFinish) => void;
}) {
  const [i, setI] = useState(0);
  const [tendered, setTendered] = useState(0);
  const [score, setScore] = useState(0);
  const [verdict, setVerdict] = useState<"ok" | "no" | null>(null);
  const level = levels[i];
  const due = useMemo(() => dueOf(level), [level]);

  function pay() {
    if (verdict) return;
    if (tendered === due) {
      playCorrect();
      setScore((s) => s + 1);
      setVerdict("ok");
      if (i === levels.length - 1) playComplete();
    } else {
      playWrong();
      setVerdict("no");
    }
  }

  function next() {
    if (i === levels.length - 1) {
      onFinish({
        score,
        maxScore: levels.length,
        stars: starsFromScore(score, levels.length),
      });
      return;
    }
    setI((n) => n + 1);
    setTendered(0);
    setVerdict(null);
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm tabular-nums text-muted">
        Stall {i + 1} of {levels.length}
      </p>
      <Card className="p-5">
        <p className="text-sm text-muted">{level.brief}</p>
        <ul className="mt-3 divide-y divide-line">
          {level.items.map((it) => (
            <li key={it.name} className="flex justify-between py-2 text-base">
              <span>{it.name}</span>
              <span className="tabular-nums">₹{it.price}</span>
            </li>
          ))}
        </ul>
        {level.discountPct ? (
          <p className="mt-3 text-sm font-medium text-peacock">
            {level.discountPct}% off the total
          </p>
        ) : null}
      </Card>

      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted uppercase">You tender</p>
          <p className="font-display text-4xl tabular-nums">₹{tendered}</p>
        </div>
        {verdict && (
          <p className={cn("text-sm font-medium", verdict === "ok" ? "text-leaf" : "text-clay")}>
            {verdict === "ok" ? "Exact change. The stall is pleased." : `The due amount is ₹${due}.`}
          </p>
        )}
      </div>

      <div className="grid grid-cols-4 gap-2">
        {COINS.map((c) => (
          <button
            key={c}
            type="button"
            disabled={!!verdict}
            onClick={() => setTendered((t) => t + c)}
            className="flex h-12 items-center justify-center rounded-md bg-paper text-sm font-semibold shadow-card active:scale-[0.96] disabled:opacity-50"
          >
            ₹{c}
          </button>
        ))}
        <button
          type="button"
          disabled={!!verdict || tendered === 0}
          onClick={() => setTendered(0)}
          className="col-span-1 flex h-12 items-center justify-center rounded-md bg-ink/6 text-sm disabled:opacity-40"
          aria-label="Clear"
        >
          <Delete className="size-4" />
        </button>
      </div>

      {!verdict ? (
        <Button size="lg" className="w-full" onClick={pay} disabled={tendered === 0}>
          Pay the stall
        </Button>
      ) : (
        <Button size="lg" className="w-full" onClick={next}>
          {i === levels.length - 1 ? "See results" : "Next stall"}
        </Button>
      )}
    </div>
  );
}
