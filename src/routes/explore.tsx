import { useEffect, useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import type { ActivityKind } from "@/lib/types";
import { AGE_META } from "@/lib/types";
import { activitiesFor, isUnlocked, KIND_META } from "@/lib/content";
import { useAppStore } from "@/lib/store";
import { useLanguage, useT } from "@/lib/i18n";
import { Shell } from "@/components/shell";
import { ActivityCard } from "@/components/activity-card";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/explore")({ component: ExplorePage });

const TABS: ActivityKind[] = ["mission", "game", "story", "puzzle"];

function ExplorePage() {
  const profile = useAppStore((s) => s.profile);
  const progress = useAppStore((s) => s.progress);
  const ensureDaily = useAppStore((s) => s.ensureDaily);
  const [tab, setTab] = useState<ActivityKind>("game");
  const lang = useLanguage();
  const t = useT();

  useEffect(() => {
    if (profile.ageGroup) ensureDaily(profile.ageGroup);
  }, [ensureDaily, profile.ageGroup]);

  if (!profile.onboarded || !profile.ageGroup) return <Navigate to="/" />;

  const items = activitiesFor(profile.ageGroup, tab);
  const meta = KIND_META[tab];

  return (
    <Shell>
      <h1 className="font-display text-3xl font-semibold">{t("navExplore")}</h1>
      <p className="mt-1 text-sm text-muted">
        {lang === "hi"
          ? `केवल ${AGE_META[profile.ageGroup].range} की राहें दिखाई जा रही हैं। सितारों से नए खेल खुलते हैं।`
          : `Only ${AGE_META[profile.ageGroup].range} trails are shown. New games unlock with stars.`}
      </p>

      <div className="kind-card mt-5 overflow-hidden rounded-2xl" style={{ "--kind-color": `var(--color-${meta.tone})` } as React.CSSProperties}>
        <img src={meta.art} alt="" className="aspect-[16/7] w-full object-cover" />
      </div>

      <div className="mt-5 flex gap-1 rounded-xl bg-ink/6 p-1">
        {TABS.map((kind) => {
          const m = KIND_META[kind];
          const Icon = m.icon;
          const active = tab === kind;
          return (
            <button
              key={kind}
              type="button"
              onClick={() => setTab(kind)}
              className={cn(
                "flex h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg text-[11px] font-medium transition-all duration-200 sm:flex-row sm:gap-1.5 sm:text-sm",
                active ? "bg-paper shadow-card" : "text-muted",
              )}
              style={active ? ({ color: `var(--color-${m.tone})` } as React.CSSProperties) : undefined}
            >
              <Icon className="size-4" strokeWidth={active ? 2.4 : 2} />
              {m.label}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-sm text-muted">{meta.blurb}</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {items.map((a) => (
          <ActivityCard
            key={a.id}
            activity={a}
            stars={progress.completed[a.id]?.stars ?? 0}
            done={Boolean(progress.completed[a.id])}
            locked={!isUnlocked(a, progress.stars, progress.dailyId, profile.unlockAll)}
            daily={progress.dailyId === a.id && !progress.dailyDone}
          />
        ))}
      </div>
    </Shell>
  );
}
