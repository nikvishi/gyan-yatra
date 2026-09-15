import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { Award, Sparkles } from "lucide-react";
import { BADGES } from "@/lib/content";
import { Button } from "@/components/ui/button";
import { StarRow } from "@/components/stars";
import { Confetti } from "@/components/confetti";
import { hapticWin } from "@/lib/haptics";

export function RewardOverlay({
  title,
  stars,
  score,
  maxScore,
  newBadges,
  onHome,
  onAgain,
}: {
  title: string;
  stars: number;
  score: number;
  maxScore: number;
  newBadges: string[];
  onHome: () => void;
  onAgain?: () => void;
}) {
  const unique = [...new Set(newBadges)];

  useEffect(() => {
    if (stars >= 1) hapticWin();
  }, [stars]);

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-night/50 p-5">
      {stars >= 2 && <Confetti count={70} fullscreen />}
      <div className="relative w-full max-w-sm overflow-hidden rounded-2xl bg-paper p-6 text-center shadow-lift rise-in">
        {stars >= 2 && <Confetti count={30} />}
        <Sparkles className="juice-tada mx-auto size-9 text-marigold" />
        <h2 className="mt-3 font-display text-3xl font-semibold">Journey marked</h2>
        <p className="mt-1 text-sm text-muted">{title}</p>
        <div className="mt-5 flex justify-center">
          <StarRow value={stars} size="lg" animate />
        </div>
        <p className="mt-2 text-sm tabular-nums text-muted">
          {score} / {maxScore}
        </p>
        {unique.length > 0 && (
          <ul className="mt-4 space-y-2">
            {unique.map((id) => {
              const badge = BADGES.find((b) => b.id === id);
              return (
                <li
                  key={id}
                  className="flex items-center justify-center gap-2 rounded-lg bg-marigold/15 px-3 py-2 text-sm font-medium"
                >
                  <Award className="size-4 text-marigold" />
                  {badge?.title ?? "New badge"}
                </li>
              );
            })}
          </ul>
        )}
        <div className="mt-6 grid gap-2">
          {onAgain && (
            <Button size="lg" className="w-full" onClick={onAgain}>
              Practise again
            </Button>
          )}
          <Button size="lg" variant={onAgain ? "outline" : undefined} className="w-full" onClick={onHome}>
            Back to camp
          </Button>
          <Button variant="ghost" size="md" className="w-full" asChild>
            <Link to="/progress">See badges</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
