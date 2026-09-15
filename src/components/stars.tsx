import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRow({
  value,
  max = 3,
  size = "md",
}: {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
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
          )}
          strokeWidth={2}
        />
      ))}
    </span>
  );
}
