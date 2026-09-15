const COLORS = [
  "var(--color-saffron)",
  "var(--color-peacock)",
  "var(--color-marigold)",
  "var(--color-leaf)",
  "var(--color-clay)",
];

/** A short, playful burst of falling confetti pieces — pure CSS, no libraries. */
export function Confetti({ count = 28 }: { count?: number }) {
  const pieces = Array.from({ length: count }, (_, i) => {
    const left = Math.random() * 100;
    const delay = Math.random() * 0.25;
    const duration = 0.9 + Math.random() * 0.6;
    const drift = (Math.random() - 0.5) * 60;
    const size = 6 + Math.random() * 6;
    const color = COLORS[i % COLORS.length];
    const rotate = Math.random() * 360;
    return { left, delay, duration, drift, size, color, rotate, key: i };
  });

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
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
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
