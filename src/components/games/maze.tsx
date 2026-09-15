import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Flag, Gem, Smile } from "lucide-react";
import type { AgeGroup } from "@/lib/types";
import { starsFromScore } from "@/lib/content";
import { playComplete, playCorrect, playPop, playStep, playWrong } from "@/lib/audio";
import { hapticError, hapticSuccess, hapticTap, hapticWin } from "@/lib/haptics";
import { Confetti } from "@/components/confetti";
import { Burst } from "@/components/burst";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PlayFinish } from "./types";

type Cell = { n: boolean; e: boolean; s: boolean; w: boolean };
type Dir = keyof Cell;

function carve(w: number, h: number): Cell[][] {
  const grid: Cell[][] = Array.from({ length: h }, () =>
    Array.from({ length: w }, () => ({ n: true, e: true, s: true, w: true })),
  );
  const seen = Array.from({ length: h }, () => Array.from({ length: w }, () => false));
  const stack: [number, number][] = [[0, 0]];
  seen[0][0] = true;
  const dirs: { dx: number; dy: number; a: Dir; b: Dir }[] = [
    { dx: 0, dy: -1, a: "n", b: "s" },
    { dx: 1, dy: 0, a: "e", b: "w" },
    { dx: 0, dy: 1, a: "s", b: "n" },
    { dx: -1, dy: 0, a: "w", b: "e" },
  ];
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const opts = dirs.filter((d) => {
      const nx = x + d.dx;
      const ny = y + d.dy;
      return nx >= 0 && ny >= 0 && nx < w && ny < h && !seen[ny][nx];
    });
    if (!opts.length) {
      stack.pop();
      continue;
    }
    const d = opts[Math.floor(Math.random() * opts.length)];
    const nx = x + d.dx;
    const ny = y + d.dy;
    grid[y][x][d.a] = false;
    grid[ny][nx][d.b] = false;
    seen[ny][nx] = true;
    stack.push([nx, ny]);
  }
  return grid;
}

function pickCoins(w: number, h: number, n: number): string[] {
  const set = new Set<string>();
  while (set.size < n) {
    const x = 1 + Math.floor(Math.random() * (w - 1));
    const y = 1 + Math.floor(Math.random() * (h - 1));
    if (x === w - 1 && y === h - 1) continue;
    set.add(`${x},${y}`);
  }
  return [...set];
}

export function MazePlay({
  age,
  onFinish,
}: {
  age: AgeGroup;
  onFinish: (r: PlayFinish) => void;
}) {
  const size = age === "little" ? 5 : age === "seeker" ? 7 : age === "scholar" ? 8 : 9;
  const need = age === "little" ? 2 : age === "youth" ? 4 : 3;
  const maze = useMemo(() => carve(size, size), [size]);
  const coins0 = useMemo(() => pickCoins(size, size, need), [size, need]);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [got, setGot] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(false);
  const [bump, setBump] = useState(0);
  const [gotBurst, setGotBurst] = useState(0);

  function step(dir: Dir) {
    if (done) return;
    const cell = maze[pos.y][pos.x];
    if (cell[dir]) {
      playWrong();
      hapticError();
      setBump((b) => b + 1);
      return;
    }
    const next = {
      x: pos.x + (dir === "e" ? 1 : dir === "w" ? -1 : 0),
      y: pos.y + (dir === "s" ? 1 : dir === "n" ? -1 : 0),
    };
    playStep();
    hapticTap();
    const key = `${next.x},${next.y}`;
    const bag = coins0.includes(key) && !got.includes(key) ? [...got, key] : got;
    if (bag.length > got.length) {
      playPop();
      playCorrect();
      hapticSuccess();
      setGotBurst((b) => b + 1);
    }
    setGot(bag);
    setPos(next);
    setMoves((m) => m + 1);
    if (next.x === size - 1 && next.y === size - 1 && bag.length >= need) {
      setDone(true);
      playComplete();
      hapticWin();
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, Dir> = {
        ArrowUp: "n",
        ArrowDown: "s",
        ArrowLeft: "w",
        ArrowRight: "e",
        w: "n",
        a: "w",
        s: "s",
        d: "e",
        W: "n",
        A: "w",
        S: "s",
        D: "e",
      };
      const dir = map[e.key];
      if (!dir) return;
      e.preventDefault();
      step(dir);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos, done, got, maze]);

  // Swipe-to-move: a light touch/pointer gesture layer over the board.
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  function onPointerDown(e: React.PointerEvent) {
    touchStart.current = { x: e.clientX, y: e.clientY };
  }
  function onPointerUp(e: React.PointerEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      step(dx > 0 ? "e" : "w");
    } else {
      step(dy > 0 ? "s" : "n");
    }
  }

  const score = got.length * 20 + (done ? 40 : 0) + Math.max(0, 30 - moves);
  const max = need * 20 + 40 + 30;
  const cellPct = 100 / size;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        Collect {need} diyas, then reach the flag in the far corner. Swipe the board, use the pad, or arrow keys.
      </p>
      <div
        key={bump}
        className={cn(
          "relative mx-auto w-full max-w-sm touch-none select-none rounded-2xl bg-gradient-to-br from-saffron/10 via-paper to-leaf/10 p-1.5 shadow-card",
          bump > 0 && "juice-shake",
        )}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {done && <Confetti count={50} fullscreen />}
        <div
          className="grid gap-0"
          style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        >
          {maze.map((row, y) =>
            row.map((cell, x) => {
              const coin = coins0.includes(`${x},${y}`) && !got.includes(`${x},${y}`);
              const end = x === size - 1 && y === size - 1;
              return (
                <div
                  key={`${x}-${y}`}
                  className={cn(
                    "aspect-square shadow-[inset_0_-2px_0_rgba(44,33,24,0.05)]",
                    cell.n && "border-t-[3px] border-ink/65",
                    cell.e && "border-r-[3px] border-ink/65",
                    cell.s && "border-b-[3px] border-ink/65",
                    cell.w && "border-l-[3px] border-ink/65",
                    end && "bg-leaf/15",
                  )}
                >
                  {coin ? (
                    <span className="pop-in grid size-full place-items-center">
                      <Gem className="size-3.5 text-marigold drop-shadow-sm sm:size-4" fill="currentColor" fillOpacity={0.25} />
                    </span>
                  ) : end ? (
                    <span className="grid size-full place-items-center">
                      <span
                        className="grid size-[68%] place-items-center rounded-md"
                        style={{
                          background: "linear-gradient(180deg, color-mix(in oklab, var(--color-leaf) 82%, white 18%), var(--color-leaf))",
                          boxShadow: "0 2px 0 0 color-mix(in oklab, var(--color-leaf) 55%, black 45%)",
                        }}
                      >
                        <Flag className="size-[62%] text-paper" />
                      </span>
                    </span>
                  ) : null}
                </div>
              );
            }),
          )}
        </div>
        {/* Player marker — a single absolutely-positioned element that glides between cells. */}
        <div
          className="pointer-events-none absolute grid place-items-center transition-all duration-150 ease-out"
          style={{
            left: `${pos.x * cellPct}%`,
            top: `${pos.y * cellPct}%`,
            width: `${cellPct}%`,
            height: `${cellPct}%`,
          }}
        >
          {gotBurst > 0 && <Burst key={gotBurst} count={10} />}
          <span
            key={`${pos.x}-${pos.y}`}
            className="pop-in grid size-[72%] place-items-center rounded-full bg-saffron text-paper shadow-card"
          >
            <Smile className="size-[65%]" />
          </span>
        </div>
      </div>
      <p className="text-center text-sm tabular-nums text-muted">
        Diyas {got.length}/{need} · {moves} steps
      </p>
      <div className="mx-auto grid w-44 grid-cols-3 gap-1.5">
        <span />
        <Button variant="outline" size="icon" className="size-11" onClick={() => step("n")} aria-label="North">
          <ArrowUp className="size-5" />
        </Button>
        <span />
        <Button variant="outline" size="icon" className="size-11" onClick={() => step("w")} aria-label="West">
          <ArrowLeft className="size-5" />
        </Button>
        <Button variant="outline" size="icon" className="size-11" onClick={() => step("s")} aria-label="South">
          <ArrowDown className="size-5" />
        </Button>
        <Button variant="outline" size="icon" className="size-11" onClick={() => step("e")} aria-label="East">
          <ArrowRight className="size-5" />
        </Button>
      </div>
      {done && (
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
