import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ArrowLeft, Users } from "lucide-react";
import { AGE_META } from "@/lib/types";
import { classroomCode } from "@/lib/content";
import { todayKey } from "@/lib/save";
import { useAppStore } from "@/lib/store";
import { useLanguage, useT, localize } from "@/lib/i18n";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/classroom")({ component: ClassroomPage });

function ClassroomPage() {
  const profile = useAppStore((s) => s.profile);
  const lang = useLanguage();
  const t = useT();

  if (!profile.onboarded || !profile.ageGroup) return <Navigate to="/" />;

  const code = classroomCode(profile.ageGroup, todayKey());
  const ageLabel = localize(lang, AGE_META[profile.ageGroup].label, AGE_META[profile.ageGroup].labelHi);

  return (
    <Shell>
      <div className="mb-5 flex items-center gap-3">
        <Link to="/profile" className="grid size-11 place-items-center rounded-md bg-paper shadow-card" aria-label="Back">
          <ArrowLeft className="size-5" />
        </Link>
        <h1 className="font-display text-2xl font-semibold leading-tight">{t("classroomTitle")}</h1>
      </div>

      <div className="kind-card kind-mission rounded-2xl bg-paper p-6 text-center shadow-card">
        <Users className="mx-auto size-8 text-clay" />
        <p className="mt-3 text-sm font-medium text-muted">
          {t("classroomToday")} · {t("classroomFor")} {ageLabel}
        </p>
        <p className="mt-2 font-display text-5xl font-bold tracking-[0.15em] text-clay tabular-nums">{code}</p>
      </div>

      <p className="mt-5 text-sm text-muted">{t("classroomBody")}</p>
    </Shell>
  );
}
