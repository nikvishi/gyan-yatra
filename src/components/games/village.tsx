import { useMemo, useState } from "react";
import type { AgeGroup } from "@/lib/types";
import { starsFromScore } from "@/lib/content";
import { playComplete, playCorrect, playWrong } from "@/lib/audio";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PlayFinish } from "./types";

type Piece = { id: string; name: string; w: number; h: number; color: string };

const SETS: Record<AgeGroup, { size: number; pieces: Piece[]; brief: string; needArea?: number }> = {
  little: {
    size: 5,
    brief: "Place a well and two huts. They must not overlap.",
    pieces: [
      { id: "well", name: "Well", w: 1, h: 1, color: "bg-peacock" },
      { id: "hut-a", name: "Hut", w: 2, h: 2, color: "bg-saffron" },
      { id: "hut-b", name: "Hut", w: 2, h: 2, color: "bg-marigold" },
    ],
  },
  seeker: {
    size: 6,
    brief: "Place a field (2×3), a school (2×2) and a well. Total area should be 11.",
    needArea: 11,
    pieces: [
      { id: "field", name: "Field", w: 3, h: 2, color: "bg-leaf" },
      { id: "school", name: "School", w: 2, h: 2, color: "bg-saffron" },
      { id: "well", name: "Well", w: 1, h: 1, color: "bg-peacock" },
    ],
  },
  scholar: {
    size: 7,
    brief: "Place a road (1×5), school (2×3) and two huts (2×2). School must not sit on the edge.",
    pieces: [
      { id: "road", name: "Road", w: 5, h: 1, color: "bg-ink/50" },
      { id: "school", name: "School", w: 3, h: 2, color: "bg-saffron" },
      { id: "hut-a", name: "Hut A", w: 2, h: 2, color: "bg-marigold" },
      { id: "hut-b", name: "Hut B", w: 2, h: 2, color: "bg-peacock" },
    ],
  },
  youth: {
    size: 8,
    brief:
      "Zone a metro line (1×6), an HQ office (3×2), a park (2×2) and a housing block (3×2). Office must not sit on the edge.",
    pieces: [
      { id: "metro", name: "Metro line", w: 6, h: 1, color: "bg-ink/50" },
      { id: "school", name: "HQ Office", w: 3, h: 2, color: "bg-saffron" },
      { id: "park", name: "Park", w: 2, h: 2, color: "bg-leaf" },
      { id: "housing", name: "Housing", w: 3, h: 2, color: "bg-peacock" },
    ],
  },
};

type Place = { id: string; x: number; y: number; w: number; h: number; color: string };

export function VillagePlay({
  age,
  onFinish,
}: {
  age: AgeGroup;
  onFinish: (r: PlayFinish) => void;
}) {
  const spec = SETS[age];
  const [held, setHeld] = useState<Piece | null>(spec.pieces[0]);
  const [placed, setPlaced] = useState<Place[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const occupied = useMemo(() => {
    const s = new Set<string>();
    for (const p of placed) {
      for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) s.add(`${p.x + x},${p.y + y}`);
    }
    return s;
  }, [placed]);

  const remaining = spec.pieces.filter((p) => !placed.some((q) => q.id === p.id));

  function drop(cx: number, cy: number) {
    if (!held) return;
    if (cx + held.w > spec.size || cy + held.h > spec.size) {
      playWrong();
      setMsg("That hangs off the map.");
      return;
    }
    for (let y = 0; y < held.h; y++) {
      for (let x = 0; x < held.w; x++) {
        if (occupied.has(`${cx + x},${cy + y}`)) {
          playWrong();
          setMsg("Something already sits there.");
          return;
        }
      }
    }
    if (held.id === "school" && (age === "scholar" || age === "youth")) {
      if (cx === 0 || cy === 0 || cx + held.w === spec.size || cy + held.h === spec.size) {
        playWrong();
        setMsg("The school must sit inside, not on the edge.");
        return;
      }
    }
    playCorrect();
    setMsg(null);
    setPlaced((ps) => [...ps, { id: held.id, x: cx, y: cy, w: held.w, h: held.h, color: held.color }]);
    const left = remaining.filter((p) => p.id !== held.id);
    setHeld(left[0] ?? null);
  }

  function undo() {
    setPlaced((ps) => ps.slice(0, -1));
    setHeld(spec.pieces.find((p) => !placed.slice(0, -1).some((q) => q.id === p.id)) ?? null);
    setMsg(null);
  }

  const area = placed.reduce((s, p) => s + p.w * p.h, 0);
  const complete = remaining.length === 0;
  const areaOk = spec.needArea ? area === spec.needArea : true;
  const win = complete && areaOk;

  function finish() {
    if (!win) return;
    playComplete();
    const score = placed.length * 20 + (areaOk ? 20 : 0);
    const max = spec.pieces.length * 20 + 20;
    onFinish({ score, maxScore: max, stars: starsFromScore(score, max) });
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">{spec.brief}</p>
      <div className="flex flex-wrap gap-2">
        {spec.pieces.map((p) => {
          const used = placed.some((q) => q.id === p.id);
          return (
            <button
              key={p.id}
              type="button"
              disabled={used}
              onClick={() => setHeld(p)}
              className={cn(
                "rounded-md px-3 py-2 text-sm font-medium shadow-card disabled:opacity-40",
                held?.id === p.id ? "ring-2 ring-saffron" : "bg-paper",
              )}
            >
              {p.name} {p.w}×{p.h}
            </button>
          );
        })}
      </div>
      <div
        className="mx-auto grid w-full max-w-sm gap-0.5 rounded-xl bg-ink/10 p-1"
        style={{ gridTemplateColumns: `repeat(${spec.size}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: spec.size * spec.size }, (_, i) => {
          const x = i % spec.size;
          const y = Math.floor(i / spec.size);
          const owner = placed.find((p) => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h);
          return (
            <button
              key={i}
              type="button"
              onClick={() => drop(x, y)}
              className={cn(
                "aspect-square rounded-sm",
                owner ? owner.color : "bg-paper hover:bg-saffron/15",
              )}
              aria-label={`cell ${x + 1},${y + 1}`}
            />
          );
        })}
      </div>
      <p className="text-sm tabular-nums text-muted">
        Built area {area}
        {spec.needArea ? ` / ${spec.needArea}` : ""}
      </p>
      {msg && <p className="text-sm text-clay">{msg}</p>}
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" onClick={undo} disabled={!placed.length}>
          Undo
        </Button>
        <Button className="flex-1" onClick={finish} disabled={!win}>
          Found the village
        </Button>
      </div>
    </div>
  );
}
