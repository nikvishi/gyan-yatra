import { useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { starsFromScore } from "@/lib/content";
import { playCorrect, playComplete, playSwipe, playWrong } from "@/lib/audio";
import { hapticError, hapticSuccess, hapticWin } from "@/lib/haptics";
import { useLanguage, localize } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SwipeCard } from "@/lib/types";
import type { PlayFinish } from "./types";

type Fly = { dir: "left" | "right" } | null;

export function SwipePlay({ cards, onFinish }: { cards: SwipeCard[]; onFinish: (r: PlayFinish) => void }) {
  const lang = useLanguage();
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [drag, setDrag] = useState(0);
  const [fly, setFly] = useState<Fly>(null);
  const [feedback, setFeedback] = useState<"right" | "wrong" | null>(null);
  const start = useRef<number | null>(null);
  const dragging = useRef(false);

  const card = cards[index];
  const done = index >= cards.length;

  function answer(saidTrue: boolean) {
    if (fly || !card) return;
    const right = saidTrue === card.isTrue;
    setFeedback(right ? "right" : "wrong");
    if (right) {
      playCorrect();
      hapticSuccess();
      setCorrect((c) => c + 1);
    } else {
      playWrong();
      hapticError();
    }
    playSwipe(saidTrue);
    setFly({ dir: saidTrue ? "right" : "left" });
    window.setTimeout(() => {
      setFly(null);
      setDrag(0);
      setFeedback(null);
      const nextIndex = index + 1;
      setIndex(nextIndex);
      if (nextIndex >= cards.length) {
        playComplete();
        hapticWin();
      }
    }, 260);
  }

  function onPointerDown(e: React.PointerEvent) {
    if (fly) return;
    dragging.current = true;
    start.current = e.clientX;
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!dragging.current || start.current === null) return;
    setDrag(e.clientX - start.current);
  }
  function onPointerUp() {
    if (!dragging.current) return;
    dragging.current = false;
    start.current = null;
    if (Math.abs(drag) > 80) {
      answer(drag > 0);
    } else {
      setDrag(0);
    }
  }

  const score = correct * (100 / Math.max(1, cards.length));
  const max = 100;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        Swipe right for True, left for False — or use the buttons. {Math.min(index, cards.length)}/{cards.length}
      </p>
      <div className="relative mx-auto h-64 w-full max-w-sm">
        {!done && cards[index + 1] && (
          <div className="absolute inset-0 translate-y-2 scale-[0.95] rounded-2xl bg-paper/70 shadow-card" aria-hidden />
        )}
        {!done && cards[index + 2] && (
          <div className="absolute inset-0 translate-y-4 scale-[0.9] rounded-2xl bg-paper/45 shadow-card" aria-hidden />
        )}
        {!done && (
          // key={index} remounts this wrapper per card so `pop-in` re-fires on
          // every new card; the drag/fly transform lives on the child instead
          // of here, since a CSS animation and an inline transform on the same
          // element fight (the animation's fill-mode keeps overriding it).
          <div key={index} className="pop-in absolute inset-0">
            <div
              className={cn(
                "absolute inset-0 flex touch-none select-none flex-col items-center justify-center gap-3 rounded-2xl bg-paper p-6 text-center shadow-card transition-transform",
                fly && "duration-300 ease-in",
              )}
              style={{
                transform: `translateX(${fly ? (fly.dir === "right" ? 420 : -420) : drag}px) rotate(${
                  (fly ? (fly.dir === "right" ? 18 : -18) : drag / 12)
                }deg)`,
                opacity: fly ? 0 : 1,
              }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={onPointerUp}
            >
              <p className="font-display text-xl font-semibold leading-snug">
                {localize(lang, card.prompt, card.promptHi)}
              </p>
              {drag > 30 && <span className="absolute left-4 top-4 text-sm font-bold text-leaf">TRUE</span>}
              {drag < -30 && <span className="absolute right-4 top-4 text-sm font-bold text-clay">FALSE</span>}
              {feedback && (
                <span
                  className={cn(
                    "absolute inset-0 grid place-items-center rounded-2xl",
                    feedback === "right" ? "bg-leaf/15" : "bg-clay/15",
                  )}
                >
                  {feedback === "right" ? (
                    <Check className="pop-in size-12 text-leaf" />
                  ) : (
                    <X className="pop-in size-12 text-clay" />
                  )}
                </span>
              )}
            </div>
          </div>
        )}
        {done && (
          <div className="absolute inset-0 grid place-items-center rounded-2xl bg-paper shadow-card">
            <p className="font-display text-xl font-semibold">
              {correct}/{cards.length} correct
            </p>
          </div>
        )}
      </div>
      {!done && (
        <div className="mx-auto flex w-full max-w-sm gap-3">
          <Button variant="outline" size="lg" className="flex-1 border-clay/40 text-clay" onClick={() => answer(false)}>
            <X className="size-5" />
            False
          </Button>
          <Button size="lg" className="flex-1 bg-leaf hover:bg-leaf/90" onClick={() => answer(true)}>
            <Check className="size-5" />
            True
          </Button>
        </div>
      )}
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
