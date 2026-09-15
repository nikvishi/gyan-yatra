import { useMemo, useState } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ArrowLeft, Coins, RotateCcw, Sparkles } from "lucide-react";
import { activitiesFor } from "@/lib/content";
import { allTopicIds } from "@/lib/curriculum";
import { dueMistakes } from "@/lib/revise";
import { REVISION_COINS, useAppStore } from "@/lib/store";
import { todayKey } from "@/lib/save";
import { useT } from "@/lib/i18n";
import { QuizPlay } from "@/components/games/quiz";
import { Confetti } from "@/components/confetti";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/revise")({ component: RevisePage });

function RevisePage() {
  const profile = useAppStore((s) => s.profile);
  const progress = useAppStore((s) => s.progress);
  const reviewMistake = useAppStore((s) => s.reviewMistake);
  const finishRevision = useAppStore((s) => s.finishRevision);
  const t = useT();
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState<{ score: number; max: number } | null>(null);

  // Frozen at mount so answering (which reschedules entries) doesn't reshape the quiz.
  const [due] = useState(() => {
    if (!profile.ageGroup) return [];
    const ids = new Set([...activitiesFor(profile.ageGroup).map((a) => a.id), ...allTopicIds()]);
    return dueMistakes(progress.mistakes, todayKey(), ids).slice(0, 10);
  });
  const questions = useMemo(() => due.map(([, m]) => m.question), [due]);

  if (!profile.onboarded || !profile.ageGroup) return <Navigate to="/" />;

  return (
    <main className="mandala-wash min-h-dvh px-4 pb-16 pt-4">
      <div className="mx-auto max-w-lg">
        <div className="mb-5 flex items-center gap-3">
          <Link
            to="/home"
            className="grid size-11 place-items-center rounded-md bg-paper shadow-card"
            aria-label="Back"
          >
            <ArrowLeft className="size-5" />
          </Link>
          <h1 className="font-display text-2xl font-semibold leading-tight">{t("reviseTitle")}</h1>
        </div>

        {result ? (
          <div className="relative overflow-hidden rounded-2xl bg-paper p-6 text-center shadow-lift rise-in">
            {result.score > 0 && <Confetti count={36} />}
            <Sparkles className="mx-auto size-8 text-marigold" />
            <h2 className="mt-3 font-display text-3xl font-semibold">{t("reviseDone")}</h2>
            <p className="mt-2 tabular-nums text-muted">
              {result.score} / {result.max}
            </p>
            <p className="mt-1 flex items-center justify-center gap-1 text-sm font-semibold text-saffron">
              +{REVISION_COINS} <Coins className="size-4" />
            </p>
            <Button size="lg" className="mt-6 w-full" asChild>
              <Link to="/home">{t("backToCamp")}</Link>
            </Button>
          </div>
        ) : questions.length === 0 ? (
          <div className="rounded-2xl bg-paper p-6 text-center shadow-card">
            <RotateCcw className="mx-auto size-8 text-peacock" />
            <p className="mt-3 text-muted">{t("reviseEmpty")}</p>
            <Button className="mt-5" asChild>
              <Link to="/explore">{t("planNew")}</Link>
            </Button>
          </div>
        ) : !started ? (
          <div className="kind-card kind-story rounded-2xl bg-paper p-6 shadow-card">
            <RotateCcw className="size-8 text-peacock" />
            <p className="mt-3 font-display text-4xl font-semibold tabular-nums">{questions.length}</p>
            <p className="text-sm text-muted">{t("reviseCount")}</p>
            <p className="mt-4 text-sm text-muted">{t("reviseBody")}</p>
            <Button size="lg" className="mt-6 w-full" onClick={() => setStarted(true)}>
              {t("reviseStart")}
            </Button>
          </div>
        ) : (
          <QuizPlay
            questions={questions}
            age={profile.ageGroup}
            onAnswer={(index, correct) => reviewMistake(due[index][0], correct)}
            onFinish={(r) => {
              finishRevision();
              setResult({ score: r.score, max: r.maxScore });
            }}
          />
        )}
      </div>
    </main>
  );
}
