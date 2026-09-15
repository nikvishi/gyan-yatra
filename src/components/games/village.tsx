import { useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  Building2,
  Droplet,
  Home,
  Route,
  School,
  TramFront,
  Trees,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import type { AgeGroup } from "@/lib/types";
import { starsFromScore } from "@/lib/content";
import { playComplete, playCorrect, playPop, playTap, playWrong } from "@/lib/audio";
import { hapticError, hapticSuccess, hapticTap, hapticWin } from "@/lib/haptics";
import { Confetti } from "@/components/confetti";
import { Burst } from "@/components/burst";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PlayFinish } from "./types";

/** CSS custom-property names (without the --color- prefix) used to render
 * each piece as a chunky, gradient+shadow "block" — see blockStyle(). */
type Tone = "peacock" | "saffron" | "marigold" | "leaf" | "clay" | "stone";
type Piece = { id: string; name: string; w: number; h: number; tone: Tone; icon: LucideIcon; roof?: boolean };

const SETS: Record<AgeGroup, { size: number; pieces: Piece[]; brief: string; needArea?: number }> = {
  little: {
    size: 5,
    brief: "Place a well and two huts. They must not overlap.",
    pieces: [
      { id: "well", name: "Well", w: 1, h: 1, tone: "peacock", icon: Droplet },
      { id: "hut-a", name: "Hut", w: 2, h: 2, tone: "saffron", icon: Home, roof: true },
      { id: "hut-b", name: "Hut", w: 2, h: 2, tone: "marigold", icon: Home, roof: true },
    ],
  },
  seeker: {
    size: 6,
    brief: "Place a field (2×3), a school (2×2) and a well. Total area should be 11.",
    needArea: 11,
    pieces: [
      { id: "field", name: "Field", w: 3, h: 2, tone: "leaf", icon: Wheat },
      { id: "school", name: "School", w: 2, h: 2, tone: "saffron", icon: School, roof: true },
      { id: "well", name: "Well", w: 1, h: 1, tone: "peacock", icon: Droplet },
    ],
  },
  scholar: {
    size: 7,
    brief: "Place a road (1×5), school (2×3) and two huts (2×2). School must not sit on the edge.",
    pieces: [
      { id: "road", name: "Road", w: 5, h: 1, tone: "stone", icon: Route },
      { id: "school", name: "School", w: 3, h: 2, tone: "saffron", icon: School, roof: true },
      { id: "hut-a", name: "Hut A", w: 2, h: 2, tone: "marigold", icon: Home, roof: true },
      { id: "hut-b", name: "Hut B", w: 2, h: 2, tone: "peacock", icon: Home, roof: true },
    ],
  },
  youth: {
    size: 8,
    brief:
      "Zone a metro line (1×6), an HQ office (3×2), a park (2×2) and a housing block (3×2). Office must not sit on the edge.",
    pieces: [
      { id: "metro", name: "Metro line", w: 6, h: 1, tone: "stone", icon: TramFront },
      { id: "school", name: "HQ Office", w: 3, h: 2, tone: "saffron", icon: Building2, roof: true },
      { id: "park", name: "Park", w: 2, h: 2, tone: "leaf", icon: Trees },
      { id: "housing", name: "Housing", w: 3, h: 2, tone: "peacock", icon: Home, roof: true },
    ],
  },
};

/** Gradient + drop-shadow that makes a flat div read as a raised 3-D block.
 * `stone` (roads/metro) stays low and flat; buildings sit taller with a roof cap. */
function blockStyle(tone: Tone, roof?: boolean): CSSProperties {
  const v = tone === "stone" ? "var(--color-ink)" : `var(--color-${tone})`;
  const light = tone === "stone" ? "color-mix(in oklab, var(--color-ink) 35%, white 65%)" : `color-mix(in oklab, ${v} 78%, white 22%)`;
  const base = tone === "stone" ? "color-mix(in oklab, var(--color-ink) 55%, white 45%)" : v;
  const deep = tone === "stone" ? "color-mix(in oklab, var(--color-ink) 75%, black 25%)" : `color-mix(in oklab, ${v} 60%, black 40%)`;
  return {
    background: `linear-gradient(180deg, ${light} 0%, ${base} ${roof ? "38%" : "100%"}, ${base} 100%)`,
    boxShadow: `0 3px 0 0 ${deep}, 0 5px 8px -2px rgba(0,0,0,.35)`,
  };
}

type Place = { id: string; x: number; y: number; w: number; h: number; tone: Tone; icon: LucideIcon; roof?: boolean };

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
  const [errorTick, setErrorTick] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [lastPlacedId, setLastPlacedId] = useState<string | null>(null);

  useEffect(() => {
    if (errorTick === 0) return;
    setShaking(true);
    const t = window.setTimeout(() => setShaking(false), 380);
    return () => window.clearTimeout(t);
  }, [errorTick]);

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
      hapticError();
      setErrorTick((t) => t + 1);
      setMsg("That hangs off the map.");
      return;
    }
    for (let y = 0; y < held.h; y++) {
      for (let x = 0; x < held.w; x++) {
        if (occupied.has(`${cx + x},${cy + y}`)) {
          playWrong();
          hapticError();
          setErrorTick((t) => t + 1);
          setMsg("Something already sits there.");
          return;
        }
      }
    }
    if (held.id === "school" && (age === "scholar" || age === "youth")) {
      if (cx === 0 || cy === 0 || cx + held.w === spec.size || cy + held.h === spec.size) {
        playWrong();
        hapticError();
        setErrorTick((t) => t + 1);
        setMsg("The school must sit inside, not on the edge.");
        return;
      }
    }
    playPop();
    playCorrect();
    hapticSuccess();
    setMsg(null);
    setLastPlacedId(held.id);
    setPlaced((ps) => [
      ...ps,
      { id: held.id, x: cx, y: cy, w: held.w, h: held.h, tone: held.tone, icon: held.icon, roof: held.roof },
    ]);
    const left = remaining.filter((p) => p.id !== held.id);
    setHeld(left[0] ?? null);
  }

  function undo() {
    setPlaced((ps) => ps.slice(0, -1));
    setHeld(spec.pieces.find((p) => !placed.slice(0, -1).some((q) => q.id === p.id)) ?? null);
    setMsg(null);
    setLastPlacedId(null);
  }

  const area = placed.reduce((s, p) => s + p.w * p.h, 0);
  const complete = remaining.length === 0;
  const areaOk = spec.needArea ? area === spec.needArea : true;
  const win = complete && areaOk;

  function finish() {
    if (!win) return;
    playComplete();
    hapticWin();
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
          const Icon = p.icon;
          return (
            <button
              key={p.id}
              type="button"
              disabled={used}
              onClick={() => {
                playTap();
                hapticTap();
                setHeld(p);
              }}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-paper shadow-card transition-transform disabled:opacity-35 sm:text-sm",
                held?.id === p.id ? "scale-105 ring-2 ring-saffron ring-offset-2 ring-offset-bg" : "",
              )}
              style={blockStyle(p.tone, p.roof)}
            >
              <Icon className="size-3.5 sm:size-4" />
              <span className="whitespace-nowrap">
                {p.name} {p.w}×{p.h}
              </span>
            </button>
          );
        })}
      </div>
      <div
        className={cn(
          "relative mx-auto grid w-full max-w-sm gap-[3px] rounded-2xl p-2 shadow-card",
          shaking && "juice-shake",
        )}
        style={{
          gridTemplateColumns: `repeat(${spec.size}, minmax(0, 1fr))`,
          background:
            "linear-gradient(180deg, color-mix(in oklab, var(--color-leaf) 14%, var(--color-paper)), color-mix(in oklab, var(--color-saffron) 10%, var(--color-paper)))",
        }}
      >
        {win && <Confetti count={50} fullscreen />}
        {Array.from({ length: spec.size * spec.size }, (_, i) => {
          const x = i % spec.size;
          const y = Math.floor(i / spec.size);
          const owner = placed.find((p) => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h);
          return (
            <button
              key={i}
              type="button"
              onClick={() => drop(x, y)}
              disabled={!!owner}
              className={cn(
                "aspect-square rounded-[4px] border border-ink/5 transition-colors",
                owner ? "opacity-0" : "bg-paper/70 hover:bg-saffron/20 active:bg-saffron/30",
              )}
              aria-label={`cell ${x + 1},${y + 1}`}
            />
          );
        })}
        {placed.map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.id}
              className="pop-in pointer-events-none absolute grid place-items-center rounded-lg"
              style={{
                left: `${(p.x / spec.size) * 100}%`,
                top: `${(p.y / spec.size) * 100}%`,
                width: `${(p.w / spec.size) * 100}%`,
                height: `${(p.h / spec.size) * 100}%`,
                padding: "2.5%",
              }}
            >
              <div
                className="relative grid size-full place-items-center rounded-lg"
                style={blockStyle(p.tone, p.roof)}
              >
                {p.id === lastPlacedId && <Burst count={10} />}
                {p.roof && (
                  <span
                    className="absolute inset-x-[8%] top-0 h-[30%] rounded-t-md"
                    style={{
                      background: `color-mix(in oklab, var(--color-${p.tone}) 45%, black 30%)`,
                      clipPath: "polygon(50% 0%, 100% 60%, 100% 100%, 0% 100%, 0% 60%)",
                    }}
                  />
                )}
                <Icon className="relative z-10 size-[38%] text-paper drop-shadow-md" />
              </div>
            </div>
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
