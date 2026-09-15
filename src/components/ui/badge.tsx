import { cn } from "@/lib/utils";

export function Chip({
  children,
  className,
  tone = "ink",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "ink" | "saffron" | "peacock" | "marigold" | "leaf" | "clay";
}) {
  const tones = {
    ink: "bg-ink/8 text-ink",
    saffron: "bg-saffron/12 text-saffron",
    peacock: "bg-peacock/12 text-peacock",
    marigold: "bg-marigold/18 text-ink",
    leaf: "bg-leaf/12 text-leaf",
    clay: "bg-clay/12 text-clay",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
