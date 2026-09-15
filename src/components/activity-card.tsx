import { Link } from "@tanstack/react-router";
import { Clock, Lock } from "lucide-react";
import type { Activity } from "@/lib/types";
import { Chip } from "@/components/ui/badge";
import { StarRow } from "@/components/stars";
import { KIND_META } from "@/lib/content";
import { cn } from "@/lib/utils";

export function ActivityCard({
  activity,
  stars = 0,
  done = false,
  locked = false,
  daily = false,
}: {
  activity: Activity;
  stars?: number;
  done?: boolean;
  locked?: boolean;
  daily?: boolean;
}) {
  const meta = KIND_META[activity.kind];
  const Icon = meta.icon;
  return (
    <Link
      to="/play/$activityId"
      params={{ activityId: activity.id }}
      className={cn(
        "kind-card block rounded-2xl bg-paper p-4 shadow-card transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift active:scale-[0.98]",
        `kind-${activity.kind}`,
        locked && "opacity-75",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="kind-icon grid size-10 shrink-0 place-items-center rounded-xl">
          <Icon className="size-5" strokeWidth={2.2} />
        </span>
        {locked ? (
          <Lock className="size-4 text-muted" />
        ) : done ? (
          <StarRow value={stars} size="sm" />
        ) : daily ? (
          <Chip tone="marigold" className="pop-in">
            Today
          </Chip>
        ) : null}
      </div>
      <h3 className="mt-3 font-display text-xl font-semibold leading-snug">{activity.title}</h3>
      <p className="mt-1 text-sm text-muted">{activity.subtitle}</p>
      <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-muted">
        <Clock className="size-3.5" />
        {locked
          ? `Unlocks at ${activity.unlockStars} stars`
          : `about ${activity.minutes} min`}
      </p>
    </Link>
  );
}
