import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import type { AgeGroup } from "@/lib/types";
import { starsFromScore } from "@/lib/content";
import { playComplete, playCorrect, playFlip } from "@/lib/audio";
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

  function step(dir: Dir) {
    if (done) return;
    const cell = maze[pos.y][pos.x];
    if (cell[dir]) return;
    const next = {
      x: pos.x + (dir === "e" ? 1 : dir === "w" ? -1 : 0),
      y: pos.y + (dir === "s" ? 1 : dir === "n" ? -1 : 0),
    };
    playFlip();
    const key = `${next.x},${next.y}`;
    const bag = coins0.includes(key) && !got.includes(key) ? [...got, key] : got;
    if (bag.length > got.length) playCorrect();
    setGot(bag);
    setPos(next);
    setMoves((m) => m + 1);
    if (next.x === size - 1 && next.y === size - 1 && bag.length >= need) {
      setDone(true);
      playComplete();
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

  const score = got.length * 20 + (done ? 40 : 0) + Math.max(0, 30 - moves);
  const max = need * 20 + 40 + 30;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        Collect {need} diyas, then reach the treasury in the far corner. Arrows or the pad move you.
      </p>
      <div
        className="mx-auto grid w-full max-w-sm gap-0 rounded-lg bg-paper p-1 shadow-card"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
      >
        {maze.map((row, y) =>
          row.map((cell, x) => {
            const here = pos.x === x && pos.y === y;
            const coin = coins0.includes(`${x},${y}`) && !got.includes(`${x},${y}`);
            const end = x === size - 1 && y === size - 1;
            return (
              <div
                key={`${x}-${y}`}
                className={cn(
                  "aspect-square",
                  cell.n && "border-t-2 border-ink/70",
                  cell.e && "border-r-2 border-ink/70",
                  cell.s && "border-b-2 border-ink/70",
                  cell.w && "border-l-2 border-ink/70",
                  here && "bg-saffron/30",
                  end && "bg-marigold/25",
                )}
              >
                {here ? (
                  <span className="grid size-full place-items-center text-[10px] font-bold">You</span>
                ) : coin ? (
                  <span className="grid size-full place-items-center">
                    <span className="size-2.5 rounded-full bg-marigold" />
                  </span>
                ) : end ? (
                  <span className="grid size-full place-items-center text-[9px]">End</span>
                ) : null}
              </div>
            );
          }),
        )}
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
