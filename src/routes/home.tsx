import { useEffect } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ArrowRight, Check, Coins, Flag, Flame, Gift, RotateCcw, Snowflake, Sparkles, Star, Sun } from "lucide-react";
import { AGE_META } from "@/lib/types";
import { activitiesFor, activityById, avatarById, isUnlocked, KIND_META, levelFromXp } from "@/lib/content";
import { PLAN_BONUS_COINS, useAppStore } from "@/lib/store";
import { dueMistakes } from "@/lib/revise";
import { allTopicIds, SUBJECT_META, curriculumFor, type Grade } from "@/lib/curriculum";
import { frameColor } from "@/lib/shop";
import { todayKey } from "@/lib/save";
import { playComplete } from "@/lib/audio";
import { useLanguage, useT, localize } from "@/lib/i18n";
import { Shell } from "@/components/shell";
import { ActivityCard } from "@/components/activity-card";
import { Progress } from "@/components/ui/progress";
import { Chip } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/home")({ component: HomePage });

function HomePage() {
  const profile = useAppStore((s) => s.profile);
  const progress = useAppStore((s) => s.progress);
  const ensureDaily = useAppStore((s) => s.ensureDaily);
  const claimPlanBonus = useAppStore((s) => s.claimPlanBonus);
  const lang = useLanguage();
  const t = useT();

  useEffect(() => {
    if (profile.ageGroup) ensureDaily(profile.ageGroup);
  }, [ensureDaily, profile.ageGroup]);

  if (!profile.onboarded || !profile.ageGroup) return <Navigate to="/" />;

  const age = profile.ageGroup;
  const avatar = avatarById(profile.avatarId);
  const missions = activitiesFor(age, "mission");
  const race = activitiesFor(age, "game").find((a) => a.engine === "race");
  const daily = progress.dailyId ? activityById(progress.dailyId) : undefined;
  const games = activitiesFor(age, "game").filter((a) => a.engine !== "race");
  const featured = [
    ...games.filter((a) => isUnlocked(a, progress.stars, progress.dailyId, profile.unlockAll)),
    ...games.filter((a) => !isUnlocked(a, progress.stars, progress.dailyId, profile.unlockAll)),
  ].slice(0, 3);
  const lvl = levelFromXp(progress.xp);
  const openMission = missions.find((m) => {
    const steps = m.mission?.steps ?? [];
    return !steps.every((s) => progress.completed[s.activityId]);
  });

  const today = todayKey();
  const catalog = activitiesFor(age);
  const dueCount = dueMistakes(progress.mistakes, today, new Set([...catalog.map((a) => a.id), ...allTopicIds()])).length;
  const nextNew = catalog.find(
    (a) =>
      a.kind !== "mission" &&
      !progress.completed[a.id] &&
      isUnlocked(a, progress.stars, progress.dailyId, profile.unlockAll),
  );
  const plan = [
    {
      key: "daily",
      label: t("planDaily"),
      done: progress.dailyDone,
      icon: Sun,
      to: daily ? { to: "/play/$activityId" as const, params: { activityId: daily.id } } : null,
    },
    {
      key: "revise",
      label: dueCount === 0 && progress.lastReviseDate !== today ? t("planReviseNone") : `${t("planRevise")} (${dueCount})`,
      done: progress.lastReviseDate === today || dueCount === 0,
      icon: RotateCcw,
      to: { to: "/revise" as const },
    },
    {
      key: "new",
      label: t("planNew"),
      done: progress.newToday.date === today && progress.newToday.count > 0,
      icon: Sparkles,
      to: nextNew
        ? { to: "/play/$activityId" as const, params: { activityId: nextNew.id } }
        : { to: "/explore" as const },
    },
  ];
  const planDone = plan.every((p) => p.done);
  const bonusClaimed = progress.planBonusDate === today;
  const ring = frameColor(profile.avatarFrame);

  return (
    <Shell>
      <section className="rise-in flex items-center gap-4">
        <img
          src={avatar.src}
          alt=""
          className="size-16 rounded-2xl object-cover"
          style={ring ? { boxShadow: `0 0 0 3px ${ring}` } : undefined}
        />
        <div>
          <p className="text-sm text-muted">{t("namasteTraveller")}</p>
          <h1 className="font-display text-3xl font-semibold">{profile.name || "Yatri"}</h1>
          <Chip tone="peacock" className="mt-1">
            {localize(lang, AGE_META[age].label, AGE_META[age].labelHi)}
          </Chip>
        </div>
      </section>

      <section className="rise-in rise-in-1 mt-6 rounded-xl bg-paper p-4 shadow-card">
        <div className="flex items-center justify-between text-sm">
          <span className="font-display text-base font-semibold text-saffron">
            {t("levelLabel")} {lvl.level}
          </span>
          <span className="tabular-nums text-muted">
            {lvl.into} / {lvl.need} xp
          </span>
        </div>
        <Progress value={(lvl.into / lvl.need) * 100} className="mt-2" />
        <div className="mt-3 grid grid-cols-3 gap-2 text-xs font-semibold">
          <span
            className="stat-pill flex items-center justify-center gap-1 rounded-lg py-1.5 tabular-nums"
            style={{ "--stat-color": "var(--color-marigold)" } as React.CSSProperties}
          >
            <Star className="size-3.5 fill-current" />
            {progress.stars} {t("starsLabel")}
          </span>
          <span
            className="stat-pill flex items-center justify-center gap-1 rounded-lg py-1.5 tabular-nums"
            style={{ "--stat-color": "var(--color-saffron)" } as React.CSSProperties}
          >
            <Coins className="size-3.5" />
            {progress.coins} {t("coinsLabel")}
          </span>
          <span
            className="stat-pill flex items-center justify-center gap-1 rounded-lg py-1.5 tabular-nums"
            style={{ "--stat-color": "var(--color-clay)" } as React.CSSProperties}
          >
            <Flame className="size-3.5" />
            {progress.streak} {t("dayStreakLabel")}
            {progress.streakFreezes > 0 && (
              <span className="ml-0.5 flex items-center text-peacock" title="Streak freeze">
                <Snowflake className="size-3" />
                {progress.streakFreezes}
              </span>
            )}
          </span>
        </div>
      </section>

      <section className="kind-card kind-story rise-in rise-in-2 mt-6 rounded-2xl bg-paper p-4 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">{t("todaysYatra")}</h2>
          <span className="text-xs font-semibold tabular-nums text-muted">
            {plan.filter((p) => p.done).length}/3
          </span>
        </div>
        <ul className="mt-3 grid gap-2">
          {plan.map((p) => {
            const Icon = p.icon;
            const row = (
              <span
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  p.done ? "bg-leaf/10 text-leaf" : "bg-ink/5 text-ink hover:bg-ink/8",
                )}
              >
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full",
                    p.done ? "bg-leaf text-paper" : "bg-paper text-muted",
                  )}
                >
                  {p.done ? <Check className="size-4" /> : <Icon className="size-4" />}
                </span>
                <span className="flex-1">{p.label}</span>
                {!p.done && <ArrowRight className="size-4 text-muted" />}
              </span>
            );
            return (
              <li key={p.key}>
                {p.done || !p.to ? row : <Link {...p.to}>{row}</Link>}
              </li>
            );
          })}
        </ul>
        {planDone && (
          <Button
            className="pop-in mt-3 w-full"
            disabled={bonusClaimed}
            onClick={() => {
              claimPlanBonus();
              playComplete();
            }}
          >
            <Gift className="size-4" />
            {bonusClaimed ? t("planClaimed") : `${t("planClaim")} +${PLAN_BONUS_COINS}`}
          </Button>
        )}
      </section>

      <Link
        to="/study"
        className="kind-card kind-game rise-in rise-in-2 mt-4 block rounded-2xl bg-paper p-4 shadow-card transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.99]"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.14em] text-saffron uppercase">{t("studyTitle")}</p>
            <h2 className="mt-1 font-display text-2xl">
              {profile.grade ? `${t("classLabel")} ${profile.grade}` : t("chooseClass")}
            </h2>
            <p className="mt-0.5 text-sm text-muted">{t("studyCardBody")}</p>
          </div>
          <ArrowRight className="size-5 shrink-0 text-saffron" />
        </div>
        {profile.grade && (
          <div className="mt-3 flex flex-wrap gap-2">
            {curriculumFor(profile.grade as Grade).map((sub) => {
              const m = SUBJECT_META[sub.id];
              const Icon = m.icon;
              return (
                <span
                  key={sub.id}
                  className="stat-pill flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
                  style={{ "--stat-color": `var(--color-${m.tone})` } as React.CSSProperties}
                >
                  <Icon className="size-3.5" />
                  {lang === "hi" ? m.titleHi : m.title}
                </span>
              );
            })}
          </div>
        )}
      </Link>

      {daily && (
        <Link
          to="/play/$activityId"
          params={{ activityId: daily.id }}
          className="kind-card kind-mission rise-in rise-in-2 mt-6 block rounded-2xl bg-paper p-4 shadow-card transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.99]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-clay uppercase">
                <Sun className="size-3.5" />
                {t("dailyChallenge")}
                {progress.dailyStreak > 0 ? ` · spark ${progress.dailyStreak}` : ""}
              </p>
              <h2 className="mt-1 font-display text-2xl">
                {localize(lang, daily.title, daily.titleHi)}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {localize(lang, daily.subtitle, daily.subtitleHi)}
              </p>
            </div>
            <Chip tone={progress.dailyDone ? "peacock" : "marigold"} className="pop-in">
              {progress.dailyDone ? t("done") : t("bonus")}
            </Chip>
          </div>
        </Link>
      )}

      {race && (
        <Link
          to="/play/$activityId"
          params={{ activityId: race.id }}
          className="rise-in rise-in-3 mt-4 block overflow-hidden rounded-2xl bg-night text-paper shadow-card transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.99]"
        >
          <div className="relative p-4">
            <div className="pointer-events-none absolute -top-8 -right-8 size-28 rounded-full bg-marigold/20 blur-2xl" />
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-marigold uppercase">
              <Flag className="size-3.5" />
              {t("featuredRace")}
            </p>
            <h2 className="mt-1 font-display text-2xl">{localize(lang, race.title, race.titleHi)}</h2>
            <p className="mt-1 text-sm text-paper/75">
              {localize(lang, race.subtitle, race.subtitleHi)}
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-marigold">
              {t("startEngine")}
              <ArrowRight className="size-4" />
            </span>
          </div>
        </Link>
      )}

      {openMission && (
        <Link
          to="/play/$activityId"
          params={{ activityId: openMission.id }}
          className="kind-card kind-mission mt-4 block overflow-hidden rounded-2xl bg-paper shadow-card transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.99]"
        >
          <div className="relative aspect-[16/7] overflow-hidden">
            <img
              src={KIND_META.mission.art}
              alt=""
              className="size-full object-cover opacity-90"
            />
          </div>
          <div className="p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-clay uppercase">
              <Flag className="size-3.5" />
              {t("openMission")}
            </p>
            <h2 className="mt-1 font-display text-2xl">
              {localize(lang, openMission.title, openMission.titleHi)}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {localize(lang, openMission.subtitle, openMission.subtitleHi)}
            </p>
          </div>
        </Link>
      )}

      <section className="mt-8">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-2xl font-semibold">{t("readyToPlay")}</h2>
          <Link to="/explore" className="text-sm font-medium text-peacock">
            {t("allTrails")}
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {featured.map((a) => (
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
      </section>
    </Shell>
  );
}
