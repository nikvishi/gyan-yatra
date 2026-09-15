import { useMemo, useRef, useState } from "react";
import type { AgeGroup } from "@/lib/types";
import { starsFromScore } from "@/lib/content";
import { playComplete, playCorrect, playWrong } from "@/lib/audio";
import { Button } from "@/components/ui/button";
import type { PlayFinish } from "./types";

type Recipe = {
  dish: string;
  line: string;
  unit: string;
  need: number;
  scoop: number;
};

function recipes(age: AgeGroup): Recipe[] {
  if (age === "little") {
    return [
      { dish: "Besan ladoo", line: "Each ladoo needs 2 spoons of besan. Make 4 ladoos.", unit: "spoons", need: 8, scoop: 1 },
      { dish: "Nimbu pani", line: "Each glass needs 3 spoons of sugar. Make 3 glasses.", unit: "spoons", need: 9, scoop: 1 },
      { dish: "Upma", line: "The pot needs 6 cups of water. Add them one by one.", unit: "cups", need: 6, scoop: 1 },
    ];
  }
  if (age === "seeker") {
    return [
      { dish: "Kheer", line: "Need ¾ cup of rice. Each scoop is ¼ cup.", unit: "¼-cups", need: 3, scoop: 1 },
      { dish: "Halwa", line: "Need 1½ cups of sooji. Each scoop is ½ cup.", unit: "½-cups", need: 3, scoop: 1 },
      { dish: "Chai", line: "A pot for 6 needs 12 spoons of tea. You already put 5.", unit: "spoons more", need: 7, scoop: 1 },
    ];
  }
  if (age === "scholar") {
    return [
      { dish: "Biryani for 10", line: "The 4-person recipe uses 400g rice. Scale it up.", unit: "grams", need: 1000, scoop: 100 },
      { dish: "Sambar", line: "6 bowls used 240ml tamarind. How much for 9 bowls?", unit: "ml", need: 360, scoop: 40 },
      { dish: "Laddu tray", line: "A 20-piece tray needs 500g sugar. How much for 8 pieces?", unit: "grams", need: 200, scoop: 25 },
    ];
  }
  return [
    { dish: "Wedding catering", line: "A 50-guest menu uses 5kg paneer. Scale to 120 guests.", unit: "kg", need: 12, scoop: 1 },
    { dish: "Office lunch", line: "A 20-thali order needs 800g dal. Cost-cut 25% batch — how much dal now?", unit: "grams", need: 600, scoop: 50 },
    { dish: "Bakery order", line: "A 12-cupcake batch needs 360g flour. Scale to 30 cupcakes.", unit: "grams", need: 900, scoop: 90 },
  ];
}

export function CookPlay({
  age,
  onFinish,
}: {
  age: AgeGroup;
  onFinish: (r: PlayFinish) => void;
}) {
  const list = useMemo(() => recipes(age), [age]);
  const [i, setI] = useState(0);
  const [amount, setAmount] = useState(0);
  const [_score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const [verdict, setVerdict] = useState<"ok" | "no" | null>(null);
  const rec = list[i];

  function plate() {
    if (verdict) return;
    if (amount === rec.need) {
      playCorrect();
      scoreRef.current += 1;
      setScore(scoreRef.current);
      setVerdict("ok");
    } else {
      playWrong();
      setVerdict("no");
    }
  }

  function next() {
    if (i === list.length - 1) {
      playComplete();
      onFinish({
        score: scoreRef.current,
        maxScore: list.length,
        stars: starsFromScore(scoreRef.current, list.length),
      });
      return;
    }
    setI((n) => n + 1);
    setAmount(0);
    setVerdict(null);
  }

  const fill = Math.min(100, (amount / rec.need) * 100);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm tabular-nums text-muted">
        Dish {i + 1} / {list.length}
      </p>
      <h2 className="font-display text-2xl">{rec.dish}</h2>
      <p className="text-sm text-muted">{rec.line}</p>

      <div className="relative h-40 overflow-hidden rounded-2xl bg-ink/8 shadow-card">
        <div
          className="absolute inset-x-0 bottom-0 bg-saffron/80 transition-[height] duration-200"
          style={{ height: `${fill}%` }}
        />
        <p className="absolute inset-0 grid place-items-center font-display text-3xl tabular-nums">
          {amount} {rec.unit}
        </p>
      </div>

      <div className="flex gap-2">
        <Button
          variant="outline"
          size="lg"
          className="flex-1"
          disabled={!!verdict || amount === 0}
          onClick={() => setAmount((a) => Math.max(0, a - rec.scoop))}
        >
          Scoop out
        </Button>
        <Button
          size="lg"
          className="flex-1"
          disabled={!!verdict}
          onClick={() => setAmount((a) => a + rec.scoop)}
        >
          Add {rec.scoop} {rec.unit}
        </Button>
      </div>

      {verdict && (
        <p className={verdict === "ok" ? "text-sm font-medium text-leaf" : "text-sm font-medium text-clay"}>
          {verdict === "ok" ? "The pot is perfect." : `Need exactly ${rec.need} ${rec.unit}.`}
        </p>
      )}

      {!verdict ? (
        <Button size="lg" className="w-full" onClick={plate} disabled={amount === 0}>
          Taste / serve
        </Button>
      ) : (
        <Button size="lg" className="w-full" onClick={next}>
          {i === list.length - 1 ? "See results" : "Next dish"}
        </Button>
      )}
    </div>
  );
}
