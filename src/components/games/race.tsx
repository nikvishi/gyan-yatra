import { useEffect, useRef, useState } from "react";
import type { AgeGroup, QuizQuestion, RaceTrack } from "@/lib/types";
import { nextMathQuestion, starsFromScore } from "@/lib/content";
import { playCorrect, playWrong } from "@/lib/audio";
import { carColor } from "@/lib/shop";
import { useAppStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PlayFinish } from "./types";

type Racer = { id: string; name: string; dist: number; speed: number; tone: string };

const FINISH = 100;
// "Easy going" pacing — more time to answer before speed drops, and a gentler
// coast-down, so the race feels forgiving rather than twitchy.
const Q_WINDOW = 12;

const TRACK: Record<
  RaceTrack,
  { sky: string; road: string; label: string; accent: string }
> = {
  grove: {
    sky: "track-sky-grove",
    road: "var(--color-track-grove-road)",
    label: "Mango Grove Rally",
    accent: "Mango trees and village dust",
  },
  pinkcity: {
    sky: "track-sky-pinkcity",
    road: "var(--color-track-pink-road)",
    label: "Pink City Circuit",
    accent: "Sandstone walls of Jaipur",
  },
  himalaya: {
    sky: "track-sky-himalaya",
    road: "var(--color-track-himalaya-road)",
    label: "Himalayan Pass",
    accent: "High wind and prayer flags",
  },
  citycircuit: {
    sky: "track-sky-citycircuit",
    road: "var(--color-track-city-road)",
    label: "Night City Circuit",
    accent: "Neon skyline and highway lights",
  },
  meadow: {
    sky: "track-sky-meadow",
    road: "var(--color-track-meadow-road)",
    label: "Butterfly Meadow Dash",
    accent: "Wildflowers and buzzing bees",
  },
  riverside: {
    sky: "track-sky-riverside",
    road: "var(--color-track-riverside-road)",
    label: "Riverside Rally",
    accent: "Boats, ghats, and morning mist",
  },
  desertstorm: {
    sky: "track-sky-desertstorm",
    road: "var(--color-track-desertstorm-road)",
    label: "Desert Storm Sprint",
    accent: "Golden dunes and camel caravans",
  },
  monsoonhighway: {
    sky: "track-sky-monsoonhighway",
    road: "var(--color-track-monsoonhighway-road)",
    label: "Monsoon Highway",
    accent: "Rain-slick roads and thunderheads",
  },
};

const RIVAL: Record<AgeGroup, { base: number; gap: number }> = {
  little: { base: 5.9, gap: 0.22 },
  seeker: { base: 6.5, gap: 0.27 },
  scholar: { base: 7.1, gap: 0.32 },
  youth: { base: 7.6, gap: 0.34 },
};

function Car({ tone }: { tone: string }) {
  return (
    <svg viewBox="0 0 72 36" className="h-8 w-16" aria-hidden>
      <rect x="10" y="14" width="48" height="12" rx="3" fill={tone} />
      <path d="M22 14h22l-4-8H28z" fill={tone} />
      <rect x="28" y="7" width="14" height="7" rx="1" fill="var(--color-paper)" opacity="0.85" />
      <circle cx="22" cy="28" r="5" fill="var(--color-night)" />
      <circle cx="50" cy="28" r="5" fill="var(--color-night)" />
      <circle cx="22" cy="28" r="2" fill="var(--color-marigold)" />
      <circle cx="50" cy="28" r="2" fill="var(--color-marigold)" />
    </svg>
  );
}

export function RacePlay({
  age,
  track,
  onFinish,
}: {
  age: AgeGroup;
  track: RaceTrack;
  onFinish: (r: PlayFinish) => void;
}) {
  const theme = TRACK[track];
  const rival = RIVAL[age];
  const youColor = carColor(useAppStore.getState().profile.carColor);
  const [phase, setPhase] = useState<"ready" | "go" | "run" | "done">("ready");
  const [count, setCount] = useState(3);
  const [q, setQ] = useState<QuizQuestion | null>(null);
  const [qLeft, setQLeft] = useState(Q_WINDOW);
  const [nitro, setNitro] = useState(0);
  const [burst, setBurst] = useState(false);
  const [asked, setAsked] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [place, setPlace] = useState(3);
  const racers = useRef<Racer[]>([
    { id: "you", name: "You", dist: 0, speed: 7, tone: youColor },
    { id: "rani", name: "Rani", dist: 0, speed: rival.base, tone: "var(--color-peacock)" },
    { id: "sher", name: "Sher", dist: 0, speed: rival.base + rival.gap, tone: "var(--color-clay)" },
  ]);
  const [, tick] = useState(0);
  const locked = useRef(false);
  const ended = useRef(false);
  const raf = useRef(0);
  const last = useRef(0);
  const qAcc = useRef(0);
  const burstRef = useRef(false);
  const correctRef = useRef(0);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  useEffect(() => {
    burstRef.current = burst;
  }, [burst]);

  useEffect(() => {
    if (phase !== "go") return;
    if (count <= 0) {
      setPhase("run");
      setQ(nextMathQuestion(age));
      setQLeft(Q_WINDOW);
      locked.current = false;
      return;
    }
    const t = window.setTimeout(() => setCount((c) => c - 1), 700);
    return () => window.clearTimeout(t);
  }, [phase, count, age]);

  useEffect(() => {
    if (phase !== "run") return;
    last.current = performance.now();
    const loop = (now: number) => {
      if (ended.current) return;
      const dt = Math.min(0.05, (now - last.current) / 1000);
      last.current = now;
      const pack = racers.current;
      const you = pack[0];
      you.speed = Math.max(3.6, you.speed - dt * 0.32);
      if (burstRef.current) you.speed = Math.min(22, you.speed + dt * 14);
      you.dist = Math.min(FINISH, you.dist + you.speed * dt);
      for (let i = 1; i < pack.length; i++) {
        const wobble = 0.6 + Math.sin(now / 400 + i) * 0.15;
        pack[i].speed = rival.base + i * rival.gap + wobble;
        pack[i].dist = Math.min(FINISH, pack[i].dist + pack[i].speed * dt);
      }
      const order = [...pack].sort((a, b) => b.dist - a.dist);
      setPlace(order.findIndex((r) => r.id === "you") + 1);

      qAcc.current += dt;
      if (qAcc.current >= 0.1) {
        qAcc.current = 0;
        setQLeft((s) => {
          if (locked.current) return s;
          const next = Math.max(0, s - 0.1);
          if (next <= 0) {
            locked.current = true;
            playWrong();
            you.speed *= 0.75;
            setNitro(0);
            window.setTimeout(() => askNext(), 500);
          }
          return next;
        });
      }

      tick((n) => n + 1);
      if (pack.some((r) => r.dist >= FINISH)) {
        wrapUp();
        return;
      }
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, rival.base, rival.gap]);

  function askNext() {
    if (ended.current) return;
    setAsked((n) => n + 1);
    setQ(nextMathQuestion(age));
    setQLeft(Q_WINDOW);
    locked.current = false;
  }

  function answer(idx: number) {
    if (!q || locked.current || phase !== "run" || ended.current) return;
    locked.current = true;
    const you = racers.current[0];
    if (idx === q.correctIndex) {
      playCorrect();
      correctRef.current += 1;
      setCorrect(correctRef.current);
      you.speed = Math.min(20, you.speed + 6.5);
      setNitro((n) => {
        const v = n + 1;
        if (v >= 3) {
          setBurst(true);
          you.speed = 22;
          window.setTimeout(() => setBurst(false), 1400);
          return 0;
        }
        return v;
      });
    } else {
      playWrong();
      you.speed *= 0.72;
      setNitro(0);
    }
    window.setTimeout(() => askNext(), 420);
  }

  useEffect(() => {
    if (phase !== "run") return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 4) answer(n - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, q]);

  function wrapUp() {
    if (ended.current) return;
    ended.current = true;
    cancelAnimationFrame(raf.current);
    setPhase("done");
    const you = racers.current[0];
    const order = [...racers.current].sort((a, b) => b.dist - a.dist);
    const p = order.findIndex((r) => r.id === "you") + 1;
    setPlace(p);
    const score = Math.round(you.dist) + correctRef.current * 8 + (p === 1 ? 20 : p === 2 ? 8 : 0);
    const max = FINISH + 10 * 8 + 20;
    const stars = starsFromScore(score, max) || (p === 1 ? 3 : p === 2 ? 2 : you.dist > 70 ? 1 : 0);
    window.setTimeout(() => finishRef.current({ score, maxScore: max, stars }), 900);
  }

  if (phase === "ready") {
    return (
      <div className="flex flex-col gap-5">
        <p className="text-xs font-semibold tracking-[0.14em] text-saffron uppercase">{theme.label}</p>
        <h2 className="font-display text-3xl">Solve to fly.</h2>
        <p className="text-sm text-muted">
          Right answers give speed and nitro. Three in a row — a burst. {theme.accent}. First to the
          arch wins.
        </p>
        <Button size="xl" onClick={() => setPhase("go")}>
          Lights out
        </Button>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <p className="text-center font-display text-2xl">
        {place === 1 ? "You took the flag." : `You finished ${place}${place === 2 ? "nd" : "rd"}.`}
      </p>
    );
  }

  const pack = racers.current;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{theme.label}</span>
        <span className="tabular-nums text-muted">
          P{place} · {correct} correct · {asked + 1} Q
        </span>
      </div>

      <div
        className={cn(
          "relative overflow-hidden rounded-2xl p-3 shadow-card",
          theme.sky,
          burst && "ring-2 ring-marigold",
        )}
      >
        {phase === "go" && (
          <div className="absolute inset-0 z-10 grid place-items-center bg-night/40">
            <span className="font-display text-7xl text-paper">{count || "GO"}</span>
          </div>
        )}
        <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-paper/30">
          <div
            className="h-full bg-marigold transition-[width] duration-150"
            style={{ width: `${pack[0].dist}%` }}
          />
        </div>
        <div className="relative h-44 rounded-xl" style={{ background: theme.road }}>
          <div className="absolute inset-x-4 top-1/2 h-0.5 -translate-y-1/2 border-t-2 border-dashed border-paper/40" />
          <div className="absolute top-2 right-2 bottom-2 w-1.5 rounded-full bg-paper" />
          {pack.map((r, i) => (
            <div
              key={r.id}
              className="absolute flex items-center gap-1 transition-[left] duration-75"
              style={{
                left: `calc(${Math.min(86, r.dist * 0.86)}%)`,
                top: `${18 + i * 36}px`,
              }}
            >
              <Car tone={r.tone} />
              <span className="rounded bg-paper/90 px-1 text-[10px] font-medium text-ink">
                {r.name}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-[11px] font-medium text-paper">Nitro</span>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn(
                "h-2 flex-1 rounded-full",
                i < nitro || burst ? "bg-marigold" : "bg-paper/30",
              )}
            />
          ))}
        </div>
      </div>

      {q && phase === "run" && (
        <div className="rounded-xl bg-paper p-4 shadow-card">
          <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
            <div className="h-full bg-saffron" style={{ width: `${(qLeft / Q_WINDOW) * 100}%` }} />
          </div>
          <p className="font-display text-2xl">{q.prompt}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {q.choices.map((c, i) => (
              <button
                key={`${q.prompt}-${c}`}
                type="button"
                onClick={() => answer(i)}
                className="min-h-12 rounded-lg bg-bg px-3 text-base font-medium shadow-card active:scale-[0.97]"
              >
                <span className="mr-2 text-xs text-muted">{i + 1}</span>
                {c}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
