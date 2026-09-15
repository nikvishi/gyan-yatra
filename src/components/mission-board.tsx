import { useEffect, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Lock } from "lucide-react";
import type { Activity } from "@/lib/types";
import { activityById } from "@/lib/content";
import { useAppStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// Stable reference: the selector below falls back to this when a mission has no
// recorded steps yet. Returning a fresh `[]` each call would break Zustand's
// reference-equality check on every render, triggering "Maximum update depth
// exceeded" (an infinite render loop) on any mission not yet started.
const NO_STEPS: string[] = [];

export function MissionBoard({ activity }: { activity: Activity }) {
  const mission = activity.mission;
  const completed = useAppStore((s) => s.progress.completed);
  const stepsDone = useAppStore((s) => s.progress.missionSteps[activity.id] ?? NO_STEPS);
  const awardBadge = useAppStore((s) => s.awardBadge);
  const completeMissionStep = useAppStore((s) => s.completeMissionStep);

  const steps = useMemo(() => {
    if (!mission) return [];
    return mission.steps.map((step) => {
      const done = Boolean(completed[step.activityId]) || stepsDone.includes(step.activityId);
      return { ...step, done, target: activityById(step.activityId) };
    });
  }, [completed, mission, stepsDone]);

  const allDone = steps.length > 0 && steps.every((s) => s.done);
  const next = steps.find((s) => !s.done);

  useEffect(() => {
    if (!mission) return;
    for (const s of mission.steps) {
      const done = Boolean(completed[s.activityId]);
      if (done && !stepsDone.includes(s.activityId)) {
        completeMissionStep(activity.id, s.activityId);
      }
    }
    const cleared = mission.steps.every(
      (s) => Boolean(completed[s.activityId]) || stepsDone.includes(s.activityId),
    );
    if (cleared) awardBadge(mission.rewardBadge);
  }, [activity.id, awardBadge, completeMissionStep, completed, mission, stepsDone]);

  if (!mission) return null;

  return (
    <div className="flex flex-col gap-5">
      <header>
        <Chip tone="saffron">Mission</Chip>
        <h1 className="mt-3 font-display text-3xl font-semibold">{activity.title}</h1>
        <p className="mt-1 text-muted">{activity.subtitle}</p>
      </header>
      <ol className="grid gap-3">
        {steps.map((s, i) => (
          <li
            key={s.activityId}
            className={cn(
              "flex items-center justify-between gap-3 rounded-xl bg-paper p-4 shadow-card",
              s.done && "bg-leaf/8",
            )}
          >
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  "grid size-9 place-items-center rounded-md text-sm font-semibold",
                  s.done ? "bg-leaf text-paper" : "bg-ink/8 text-ink",
                )}
              >
                {s.done ? <Check className="size-4" /> : i + 1}
              </span>
              <div>
                <p className="font-medium">{s.label}</p>
                <p className="text-sm text-muted">{s.target?.title ?? s.activityId}</p>
              </div>
            </div>
            {s.done ? (
              <span className="text-xs font-medium text-leaf">Done</span>
            ) : s.target ? (
              <Button size="md" asChild>
                <Link to="/play/$activityId" params={{ activityId: s.target.id }}>
                  Play
                </Link>
              </Button>
            ) : (
              <Lock className="size-4 text-muted" />
            )}
          </li>
        ))}
      </ol>
      {allDone ? (
        <p className="rounded-lg bg-marigold/15 px-4 py-3 text-sm font-medium">
          Mission complete. A new badge is waiting on your trail.
        </p>
      ) : next ? (
        <p className="text-sm text-muted">Next: {next.label}</p>
      ) : null}
    </div>
  );
}
