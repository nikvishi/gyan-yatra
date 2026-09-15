import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Lock } from "lucide-react";
import { activityById, isUnlocked } from "@/lib/content";
import { useAppStore } from "@/lib/store";
import { playComplete } from "@/lib/audio";
import { QuizPlay } from "@/components/games/quiz";
import { MemoryPlay } from "@/components/games/memory";
import { StoryPlay } from "@/components/games/story";
import { BazaarPlay } from "@/components/games/bazaar";
import { SequencePlay } from "@/components/games/sequence";
import { TimelinePlay } from "@/components/games/timeline";
import { RacePlay } from "@/components/games/race";
import { MarketPlay } from "@/components/games/market";
import { CookPlay } from "@/components/games/cook";
import { MazePlay } from "@/components/games/maze";
import { VillagePlay } from "@/components/games/village";
import { RaagPlay } from "@/components/games/raag";
import { SwipePlay } from "@/components/games/swipe";
import { MissionBoard } from "@/components/mission-board";
import { RewardOverlay } from "@/components/reward-overlay";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/badge";
import type { PlayFinish } from "@/components/games/types";
import type { QuizQuestion } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/play/$activityId")({ component: PlayPage });

const WIDE: Set<string> = new Set(["race", "maze", "village"]);

function PlayPage() {
  const { activityId } = Route.useParams();
  const navigate = useNavigate();
  const profile = useAppStore((s) => s.profile);
  const progress = useAppStore((s) => s.progress);
  const recordResult = useAppStore((s) => s.recordResult);
  const awardBadge = useAppStore((s) => s.awardBadge);
  const recordMistake = useAppStore((s) => s.recordMistake);
  const ensureDaily = useAppStore((s) => s.ensureDaily);
  const [reward, setReward] = useState<(PlayFinish & { badges: string[] }) | null>(null);

  const activity = useMemo(() => activityById(activityId), [activityId]);

  useEffect(() => {
    if (profile.ageGroup) ensureDaily(profile.ageGroup);
  }, [ensureDaily, profile.ageGroup]);

  if (!profile.onboarded || !profile.ageGroup) return <Navigate to="/" />;
  if (!activity) {
    return (
      <main className="mandala-wash grid min-h-dvh place-items-center p-6">
        <p>That trail could not be found.</p>
        <Link to="/home" className="mt-3 text-saffron">
          Back to camp
        </Link>
      </main>
    );
  }
  if (activity.age !== profile.ageGroup) return <Navigate to="/explore" />;

  const open = isUnlocked(activity, progress.stars, progress.dailyId, profile.unlockAll);

  function mistakesFrom(questions: QuizQuestion[]) {
    return (index: number, correct: boolean) => {
      if (!correct && activity && questions[index]) recordMistake(activity.id, questions[index]);
    };
  }

  function finish(r: PlayFinish) {
    if (!activity) return;
    playComplete();
    const state = useAppStore.getState();
    const before = new Set(state.progress.badges);
    const extras: string[] = [];
    if (Object.keys(state.progress.completed).length === 0) extras.push("first-step");

    const storiesAlready = Object.keys(state.progress.completed).filter(
      (id) => activityById(id)?.kind === "story",
    ).length;
    if (storiesAlready + (activity.kind === "story" ? 1 : 0) >= 2) extras.push("story-listener");

    if (activity.engine === "race" && r.stars >= 2) extras.push("race-ace");
    if (activity.engine === "market" && r.stars >= 1) extras.push("market-mogul");
    if (activity.engine === "cook" && r.stars >= 2) extras.push("chef-hat");
    if (activity.engine === "maze" && r.stars >= 2) extras.push("maze-runner");
    if (activity.engine === "village" && r.stars >= 2) extras.push("village-planner");
    if (activity.engine === "raag" && r.stars >= 2) extras.push("swar-sadhak");
    if (activity.engine === "swipe" && r.stars >= 2) extras.push("swipe-sharp");

    recordResult(
      {
        activityId: activity.id,
        stars: r.stars,
        score: r.score,
        maxScore: r.maxScore,
        completedAt: new Date().toISOString(),
      },
      extras,
    );

    const afterRecord = useAppStore.getState();
    if (afterRecord.progress.stars >= 15) extras.push("star-collector");
    if (activity.id === "little-rangoli" && r.stars >= 2) extras.push("color-keeper");
    extras.forEach(awardBadge);

    const after = useAppStore.getState().progress.badges;
    setReward({ ...r, badges: after.filter((b) => !before.has(b)) });
  }

  return (
    <main className="mandala-wash min-h-dvh px-4 pb-16 pt-4">
      <div className={cn("mx-auto", WIDE.has(activity.engine) ? "max-w-2xl" : "max-w-lg")}>
        <div className="mb-5 flex items-center gap-3">
          <Link
            to="/explore"
            className="grid size-11 place-items-center rounded-md bg-paper shadow-card"
            aria-label="Back"
          >
            <ArrowLeft className="size-5" />
          </Link>
          <div>
            <Chip>{activity.kind}</Chip>
            <h1 className="font-display text-2xl font-semibold leading-tight">{activity.title}</h1>
          </div>
        </div>

        {!open ? (
          <div className="rounded-2xl bg-paper p-6 text-center shadow-card">
            <Lock className="mx-auto size-8 text-muted" />
            <h2 className="mt-3 font-display text-2xl">Still locked</h2>
            <p className="mt-2 text-sm text-muted">
              Earn {activity.unlockStars} stars on other trails to open this one. Math Racing and
              today’s challenge stay free.
            </p>
            <Button className="mt-5" asChild>
              <Link to="/explore">Find an open trail</Link>
            </Button>
          </div>
        ) : activity.kind === "mission" && activity.mission ? (
          <MissionBoard activity={activity} />
        ) : activity.engine === "quiz" && activity.quiz ? (
          <QuizPlay
            questions={activity.quiz}
            onFinish={finish}
            age={activity.age}
            onAnswer={mistakesFrom(activity.quiz)}
          />
        ) : activity.engine === "memory" && activity.memory ? (
          <MemoryPlay pairs={activity.memory.pairs} onFinish={finish} />
        ) : activity.engine === "story" && activity.story ? (
          <StoryPlay
            story={activity.story}
            onFinish={finish}
            age={activity.age}
            onAnswer={mistakesFrom(activity.story.quiz)}
          />
        ) : activity.engine === "bazaar" && activity.bazaar ? (
          <BazaarPlay levels={activity.bazaar} onFinish={finish} />
        ) : activity.engine === "sequence" && activity.sequence ? (
          <SequencePlay items={activity.sequence} onFinish={finish} age={activity.age} />
        ) : activity.engine === "timeline" && activity.timeline ? (
          <TimelinePlay
            intro={activity.timeline.intro}
            events={activity.timeline.events}
            onFinish={finish}
          />
        ) : activity.engine === "race" ? (
          <RacePlay
            age={activity.age}
            track={activity.race?.track ?? "grove"}
            onFinish={finish}
          />
        ) : activity.engine === "market" ? (
          <MarketPlay age={activity.age} onFinish={finish} />
        ) : activity.engine === "cook" ? (
          <CookPlay age={activity.age} onFinish={finish} />
        ) : activity.engine === "maze" ? (
          <MazePlay age={activity.age} onFinish={finish} />
        ) : activity.engine === "village" ? (
          <VillagePlay age={activity.age} onFinish={finish} />
        ) : activity.engine === "raag" ? (
          <RaagPlay age={activity.age} onFinish={finish} />
        ) : activity.engine === "swipe" && activity.swipe ? (
          <SwipePlay cards={activity.swipe} onFinish={finish} />
        ) : (
          <p>This activity is not ready.</p>
        )}
      </div>

      {reward && (
        <RewardOverlay
          title={activity.title}
          stars={reward.stars}
          score={reward.score}
          maxScore={reward.maxScore}
          newBadges={reward.badges}
          onHome={() => {
            setReward(null);
            void navigate({ to: "/home" });
          }}
        />
      )}
    </main>
  );
}
