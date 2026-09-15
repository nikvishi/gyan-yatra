import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { AGE_META, type AgeGroup } from "@/lib/types";
import { AVATARS } from "@/lib/content";
import { GRADES } from "@/lib/curriculum";
import { useAppStore } from "@/lib/store";
import { useLanguage, useT, localize } from "@/lib/i18n";
import { SignedIn, SignedOut, UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/profile")({ component: ProfilePage });

function ProfilePage() {
  const profile = useAppStore((s) => s.profile);
  const setAge = useAppStore((s) => s.setAge);
  const setAvatar = useAppStore((s) => s.setAvatar);
  const setName = useAppStore((s) => s.setName);
  const resetJourney = useAppStore((s) => s.resetJourney);
  const setUnlockAll = useAppStore((s) => s.setUnlockAll);
  const setGrade = useAppStore((s) => s.setGrade);
  const { user, isPending } = useCurrentUserState();
  const lang = useLanguage();
  const t = useT();

  if (!profile.onboarded || !profile.ageGroup) return <Navigate to="/" />;

  return (
    <Shell>
      <h1 className="font-display text-3xl font-semibold">{t("youTitle")}</h1>
      <p className="mt-1 text-sm text-muted">{t("nameCompanionAge")}</p>

      <label className="mt-6 block">
        <span className="text-xs font-medium tracking-wide text-muted uppercase">
          {t("nameLabel")}
        </span>
        <input
          defaultValue={profile.name}
          maxLength={24}
          onBlur={(e) => setName(e.target.value)}
          className="mt-1.5 h-12 w-full rounded-lg bg-paper px-4 text-base shadow-card outline-none focus:ring-2 focus:ring-saffron"
        />
      </label>

      <h2 className="mt-8 text-xs font-medium tracking-wide text-muted uppercase">
        {t("companion")}
      </h2>
      <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {AVATARS.map((a) => (
          <li key={a.id}>
            <button
              type="button"
              onClick={() => setAvatar(a.id)}
              className={cn(
                "w-full overflow-hidden rounded-xl p-1",
                profile.avatarId === a.id ? "bg-paper shadow-lift ring-2 ring-saffron" : "bg-paper/70",
              )}
            >
              <img src={a.src} alt={a.name} className="aspect-square w-full rounded-lg object-cover" />
              <span className="mt-1 block text-center text-xs">{a.name}</span>
            </button>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-xs font-medium tracking-wide text-muted uppercase">
        {t("classLabel")}
      </h2>
      <div className="mt-2 grid grid-cols-6 gap-2">
        {GRADES.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGrade(g)}
            className={cn(
              "h-11 rounded-xl bg-paper font-display text-lg font-semibold shadow-card",
              profile.grade === g ? "text-saffron ring-2 ring-saffron" : "text-ink",
            )}
          >
            {g}
          </button>
        ))}
      </div>

      <h2 className="mt-8 text-xs font-medium tracking-wide text-muted uppercase">
        {t("ageBand")}
      </h2>
      <p className="mt-1 text-sm text-muted">{t("ageBandBody")}</p>
      <div className="mt-3 grid gap-2">
        {(Object.keys(AGE_META) as AgeGroup[]).map((age) => (
          <button
            key={age}
            type="button"
            onClick={() => setAge(age)}
            className={cn(
              "rounded-xl bg-paper px-4 py-3 text-left shadow-card",
              profile.ageGroup === age && "ring-2 ring-saffron",
            )}
          >
            <span className="font-medium">{localize(lang, AGE_META[age].label, AGE_META[age].labelHi)}</span>
            <span className="ml-2 text-sm text-muted">{AGE_META[age].range}</span>
          </button>
        ))}
      </div>

      <section className="mt-8 rounded-xl bg-paper p-4 shadow-card">
        <h2 className="font-medium">{t("parentAccount")}</h2>
        <p className="mt-1 text-sm text-muted">{t("parentAccountBody")}</p>
        <div className="mt-3">
          {isPending ? (
            <div className="h-8 w-32 animate-pulse rounded-full bg-ink/10" />
          ) : (
            <>
              <SignedIn>
                <UserButton />
              </SignedIn>
              <SignedOut>
                <Button variant="outline" asChild>
                  <Link to="/login">{t("parentSignIn")}</Link>
                </Button>
              </SignedOut>
            </>
          )}
        </div>
        {user && (
          <p className="mt-2 text-xs text-muted">
            {t("signedInAs")} {user.displayName ?? user.primaryEmail}
          </p>
        )}
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button variant="outline" asChild>
            <Link to="/parent">{t("parentReportTitle")}</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/classroom">{t("classroomTitle")}</Link>
          </Button>
        </div>
      </section>

      <section className="mt-4 flex items-start justify-between gap-4 rounded-xl bg-paper p-4 shadow-card">
        <div>
          <h2 className="font-medium">{t("testerMode")}</h2>
          <p className="mt-1 text-sm text-muted">{t("testerModeBody")}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={profile.unlockAll}
          aria-label={t("testerMode")}
          onClick={() => setUnlockAll(!profile.unlockAll)}
          className={cn(
            "relative mt-1 h-7 w-12 shrink-0 rounded-full transition-colors duration-200",
            profile.unlockAll ? "bg-saffron" : "bg-ink/15",
          )}
        >
          <span
            className={cn(
              "absolute top-1 left-1 size-5 rounded-full bg-paper shadow transition-transform duration-200",
              profile.unlockAll && "translate-x-5",
            )}
          />
        </button>
      </section>

      <Button
        variant="ghost"
        className="mt-8 text-clay"
        onClick={() => {
          if (window.confirm(t("resetJourneyConfirm"))) {
            resetJourney();
          }
        }}
      >
        {t("resetJourney")}
      </Button>
    </Shell>
  );
}
