import { cn } from "@/lib/utils";

export function Progress({
  value,
  className,
  tone = "saffron",
}: {
  value: number;
  className?: string;
  tone?: "saffron" | "peacock" | "marigold";
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const fill =
    tone === "peacock" ? "bg-peacock" : tone === "marigold" ? "bg-marigold" : "bg-saffron";
  return (
    <div
      className={cn("h-2.5 overflow-hidden rounded-full bg-ink/10", className)}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-300 ease-out", fill)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
