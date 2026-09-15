import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

const COLORS = [
  "var(--color-saffron)",
  "var(--color-peacock)",
  "var(--color-marigold)",
  "var(--color-leaf)",
  "var(--color-clay)",
];

/** A short, playful burst of falling confetti pieces — pure CSS, no libraries.
 * `fullscreen` breaks out of the parent card to cover the whole viewport, for
 * big win moments (RewardOverlay) rather than staying confined to a small box. */
export function Confetti({ count = 28, fullscreen = false }: { count?: number; fullscreen?: boolean }) {
  const fallDist = fullscreen ? "100vh" : "160px";
  const pieces = Array.from({ length: count }, (_, i) => {
    const left = Math.random() * 100;
    const delay = Math.random() * 0.35;
    const duration = fullscreen ? 1.6 + Math.random() * 1.1 : 0.9 + Math.random() * 0.6;
    const drift = (Math.random() - 0.5) * (fullscreen ? 140 : 60);
    const size = (fullscreen ? 8 : 6) + Math.random() * (fullscreen ? 8 : 6);
    const color = COLORS[i % COLORS.length];
    const rotate = 360 + Math.random() * 720;
    return { left, delay, duration, drift, size, color, rotate, key: i };
  });

  return (
    <div
      className={cn(
        "pointer-events-none overflow-hidden",
        fullscreen ? "fixed inset-0 z-50" : "absolute inset-0",
      )}
      aria-hidden
    >
      {pieces.map((p) => (
        <span
          key={p.key}
          className="confetti-piece absolute top-0 rounded-sm"
          style={
            {
              left: `${p.left}%`,
              width: p.size,
              height: p.size * 0.5,
              backgroundColor: p.color,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              "--confetti-drift": `${p.drift}px`,
              "--confetti-rotate": `${p.rotate}deg`,
              "--confetti-fall-dist": fallDist,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
