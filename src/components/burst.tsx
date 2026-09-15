import type { CSSProperties } from "react";

const COLORS = [
  "var(--color-saffron)",
  "var(--color-peacock)",
  "var(--color-marigold)",
  "var(--color-leaf)",
  "var(--color-clay)",
];

/** A small radial particle pop — fired at the point of a correct tap, a
 * placed piece, a matched pair. Cheaper and quicker than full-screen
 * confetti, but gives every "yes!" moment a tactile burst instead of a
 * silent state change. Self-removes; pass a fresh `id` to re-trigger. */
export function Burst({ count = 10, size = 5 }: { count?: number; size?: number }) {
  const pieces = Array.from({ length: count }, (_, i) => {
    const angle = (360 / count) * i + (Math.random() * 24 - 12);
    const dist = 26 + Math.random() * 18;
    const rotate = Math.random() * 360;
    const rad = (angle * Math.PI) / 180;
    return {
      key: i,
      color: COLORS[i % COLORS.length],
      dx: Math.cos(rad) * dist,
      dy: Math.sin(rad) * dist,
      rotate,
      delay: Math.random() * 60,
    };
  });

  return (
    <div className="pointer-events-none absolute inset-0 z-20" aria-hidden>
      {pieces.map((p) => (
        <span
          key={p.key}
          className="juice-burst-piece absolute left-1/2 top-1/2 rounded-full"
          style={
            {
              width: size,
              height: size,
              backgroundColor: p.color,
              animationDelay: `${p.delay}ms`,
              "--burst-rotate": `${p.rotate}deg`,
              "--burst-dist": `${p.dy}px`,
              transform: `translate(calc(-50% + ${p.dx}px), -50%)`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
