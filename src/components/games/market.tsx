import { useState } from "react";
import type { AgeGroup } from "@/lib/types";
import { starsFromScore } from "@/lib/content";
import { playComplete, playCorrect, playWrong } from "@/lib/audio";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { PlayFinish } from "./types";

type Good = { id: string; name: string; buy: number; sell: number };

const CATALOG: Record<AgeGroup, { name: string; base: number }[]> = {
  little: [
    { name: "Mangoes", base: 6 },
    { name: "Bananas", base: 4 },
    { name: "Guavas", base: 5 },
  ],
  seeker: [
    { name: "Haldi", base: 18 },
    { name: "Jeera", base: 14 },
    { name: "Chilli", base: 12 },
    { name: "Tea", base: 22 },
  ],
  scholar: [
    { name: "Silk", base: 80 },
    { name: "Brass", base: 55 },
    { name: "Saffron", base: 120 },
    { name: "Indigo", base: 40 },
  ],
  youth: [
    { name: "Gold ETF unit", base: 62 },
    { name: "Bank stock", base: 145 },
    { name: "Bond fund unit", base: 100 },
    { name: "IT stock", base: 180 },
  ],
};

function rollGoods(age: AgeGroup): Good[] {
  return CATALOG[age].map((g, i) => {
    const buy = g.base + (i % 2 === 0 ? 2 : -1);
    const swing = age === "little" ? 3 : age === "seeker" ? 8 : age === "scholar" ? 25 : 35;
    const sell = Math.max(1, buy + Math.floor(Math.random() * (swing * 2 + 1)) - Math.floor(swing * 0.4));
    return { id: g.name, name: g.name, buy, sell };
  });
}

export function MarketPlay({
  age,
  onFinish,
}: {
  age: AgeGroup;
  onFinish: (r: PlayFinish) => void;
}) {
  const purse0 = age === "little" ? 40 : age === "seeker" ? 120 : 400;
  const rounds = age === "little" ? 2 : 3;
  const [goods, setGoods] = useState(() => rollGoods(age));
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<"buy" | "sell" | "done">("buy");
  const [qty, setQty] = useState<Record<string, number>>({});
  const [purse, setPurse] = useState(purse0);
  const [profit, setProfit] = useState(0);
  const [hits, setHits] = useState(0);

  const spent = goods.reduce((s, g) => s + (qty[g.id] ?? 0) * g.buy, 0);
  const revenue = goods.reduce((s, g) => s + (qty[g.id] ?? 0) * g.sell, 0);
  const dayProfit = revenue - spent;

  function add(id: string, dir: number) {
    setQty((q) => {
      const cur = q[id] ?? 0;
      const next = Math.max(0, cur + dir);
      const nextSpent = goods.reduce((s, g) => s + (g.id === id ? next : (q[g.id] ?? 0)) * g.buy, 0);
      if (nextSpent > purse) return q;
      return { ...q, [id]: next };
    });
  }

  function openMorning() {
    setPhase("sell");
  }

  function sellAll() {
    if (dayProfit >= 0) playCorrect();
    else playWrong();
    const nextProfit = profit + dayProfit;
    const nextPurse = purse - spent + revenue;
    const nextHits = hits + (dayProfit > 0 ? 1 : 0);
    setProfit(nextProfit);
    setPurse(nextPurse);
    setHits(nextHits);
    setQty({});
    if (round + 1 >= rounds) {
      playComplete();
      setPhase("done");
      const score = Math.max(0, nextProfit);
      const max = purse0;
      onFinish({
        score,
        maxScore: max,
        stars: starsFromScore(Math.max(0, nextProfit + purse0 / 4), purse0),
      });
      return;
    }
    setRound((r) => r + 1);
    setGoods(rollGoods(age));
    setPhase("buy");
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between text-sm text-muted">
        <span>
          Day {round + 1} / {rounds}
        </span>
        <span className="tabular-nums font-medium text-ink">
          Purse ₹{purse} · book ₹{profit}
        </span>
      </div>
      <p className="text-sm text-muted">
        {phase === "buy"
          ? "Stock the stall. Spend only what you have. Prices change each dawn."
          : phase === "sell"
            ? "Morning prices are in. Sell the lot and count profit or loss."
            : "The bazaar closes."}
      </p>

      <ul className="grid gap-2">
        {goods.map((g) => (
          <li key={g.id}>
            <Card className="flex items-center justify-between gap-3 p-3">
              <div>
                <p className="font-medium">{g.name}</p>
                <p className="text-sm tabular-nums text-muted">
                  {phase === "buy"
                    ? `Buy ₹${g.buy}`
                    : `Bought ₹${g.buy} → sell ₹${g.sell} · ${qty[g.id] ?? 0} crates`}
                </p>
              </div>
              {phase === "buy" ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="grid size-10 place-items-center rounded-md bg-ink/8"
                    onClick={() => add(g.id, -1)}
                    aria-label={`Remove ${g.name}`}
                  >
                    −
                  </button>
                  <span className="w-6 text-center tabular-nums">{qty[g.id] ?? 0}</span>
                  <button
                    type="button"
                    className="grid size-10 place-items-center rounded-md bg-saffron text-saffron-fg"
                    onClick={() => add(g.id, 1)}
                    aria-label={`Add ${g.name}`}
                  >
                    +
                  </button>
                </div>
              ) : (
                <span className="text-sm tabular-nums">
                  ₹{(qty[g.id] ?? 0) * g.sell}
                </span>
              )}
            </Card>
          </li>
        ))}
      </ul>

      {phase === "buy" && (
        <p className="text-sm tabular-nums text-muted">Cart ₹{spent} · left ₹{purse - spent}</p>
      )}
      {phase === "sell" && (
        <p className={`text-sm font-medium ${dayProfit >= 0 ? "text-leaf" : "text-clay"}`}>
          Today’s {dayProfit >= 0 ? "profit" : "loss"} ₹{Math.abs(dayProfit)}
        </p>
      )}

      {phase === "buy" && (
        <Button size="lg" className="w-full" onClick={openMorning} disabled={spent === 0}>
          Sleep — open at dawn
        </Button>
      )}
      {phase === "sell" && (
        <Button size="lg" className="w-full" onClick={sellAll}>
          Sell everything
        </Button>
      )}
      {phase === "done" && (
        <p className="text-sm text-muted">
          Closed with ₹{purse} and {hits} profitable mornings.
        </p>
      )}
    </div>
  );
}
