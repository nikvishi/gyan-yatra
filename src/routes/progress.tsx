import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { Award, Lock } from "lucide-react";
import { BADGES, activitiesFor, levelFromXp } from "@/lib/content";
import { useAppStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { Shell } from "@/components/shell";
import { Progress } from "@/components/ui/progress";
import { StarRow } from "@/components/stars";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/progress")({ component: ProgressPage });

function ProgressPage() {
  const profile = useAppStore((s) => s.profile);
  const progress = useAppStore((s) => s.progress);
  const t = useT();
  if (!profile.onboarded || !profile.ageGroup) return <Navigate to="/" />;

  const age = profile.ageGroup;
  const badges = BADGES.filter((b) => b.ages.includes(age));
  const lvl = levelFromXp(progress.xp);
  const catalog = activitiesFor(age);
  const doneCount = catalog.filter((a) => progress.completed[a.id]).length;
  const lockedCount = catalog.filter((a) => (a.unlockStars ?? 0) > progress.stars).length;

  return (
    <Shell>
      <h1 className="font-display text-3xl font-semibold">{t("yourTrail")}</h1>
      <p className="mt-1 text-sm text-muted">{t("trailStaysOnDevice")}</p>

      <section className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { k: t("level"), v: String(lvl.level), color: "var(--color-saffron)" },
          { k: t("stars"), v: String(progress.stars), color: "var(--color-marigold)" },
          { k: t("coins"), v: String(progress.coins), color: "var(--color-clay)" },
          { k: t("streak"), v: `${progress.streak}d`, color: "var(--color-leaf)" },
        ].map((s) => (
          <div
            key={s.k}
            className="rounded-xl bg-paper p-4 text-center shadow-card"
            style={{ borderTop: `3px solid ${s.color}` }}
          >
            <p className="font-display text-2xl tabular-nums font-semibold" style={{ color: s.color }}>
              {s.v}
            </p>
            <p className="text-xs text-muted">{s.k}</p>
          </div>
        ))}
      </section>

      <section className="mt-4 rounded-xl bg-paper p-4 shadow-card">
        <div className="flex justify-between text-sm">
          <span>
            {t("level")} {lvl.level} {t("levelPath")}
          </span>
          <span className="tabular-nums text-muted">
            {lvl.into} / {lvl.need}
          </span>
        </div>
        <Progress value={(lvl.into / lvl.need) * 100} className="mt-2" />
        <p className="mt-3 text-sm text-muted">
          {doneCount} / {catalog.length} {t("trailsFinished")}
          {lockedCount > 0 ? ` · ${lockedCount} ${t("stillLocked")}` : ""}
          {progress.dailyDone ? ` · ${t("dailyDone")}` : ""}
        </p>
        <Button variant="outline" size="md" className="mt-3 w-full" asChild>
          <Link to="/certificate">{t("certTitle")}</Link>
        </Button>
      </section>

      <h2 className="mt-8 font-display text-2xl font-semibold">{t("badges")}</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {badges.map((b) => {
          const on = progress.badges.includes(b.id);
          return (
            <li
              key={b.id}
              className={cn(
                "flex gap-3 rounded-xl bg-paper p-4 shadow-card transition-transform duration-200",
                !on && "opacity-70",
                on && "hover-wiggle",
              )}
            >
              <span
                className={cn(
                  "grid size-11 shrink-0 place-items-center rounded-full",
                  on ? "pop-in bg-marigold/20 text-marigold" : "bg-ink/6 text-muted",
                )}
              >
                {on ? <Award className="size-5" /> : <Lock className="size-5" />}
              </span>
              <div>
                <p className="font-medium">{b.title}</p>
                <p className="text-sm text-muted">{b.description}</p>
              </div>
            </li>
          );
        })}
      </ul>

      <h2 className="mt-8 font-display text-2xl font-semibold">{t("recentPlay")}</h2>
      <ul className="mt-3 grid gap-2">
        {Object.values(progress.completed)
          .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
          .slice(0, 8)
          .map((r) => (
            <li
              key={r.activityId}
              className="flex items-center justify-between rounded-lg bg-paper px-4 py-3 shadow-card"
            >
              <span className="text-sm font-medium capitalize">
                {r.activityId.replace(/-/g, " ")}
              </span>
              <StarRow value={r.stars} size="sm" />
            </li>
          ))}
        {Object.keys(progress.completed).length === 0 && (
          <li className="text-sm text-muted">{t("playToFillTrail")}</li>
        )}
      </ul>
    </Shell>
  );
}
