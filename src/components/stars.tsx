import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRow({
  value,
  max = 3,
  size = "md",
  animate = false,
}: {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  /** Pop each earned star in with a staggered delay — used on the win screen. */
  animate?: boolean;
}) {
  const cls = size === "lg" ? "size-7" : size === "sm" ? "size-3.5" : "size-4.5";
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} of ${max} stars`}>
      {Array.from({ length: max }, (_, i) => (
        <Star
          key={i}
          className={cn(
            cls,
            i < value ? "fill-marigold text-marigold" : "fill-transparent text-ink/25",
            animate && i < value && "pop-in",
          )}
          style={animate && i < value ? { animationDelay: `${150 + i * 150}ms` } : undefined}
          strokeWidth={2}
        />
      ))}
    </span>
  );
}
