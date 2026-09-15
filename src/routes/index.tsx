import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Languages } from "lucide-react";
import { AGE_META, type AgeGroup } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { Wordmark } from "@/components/motifs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({ component: AgeGate });

const ORDER: AgeGroup[] = ["little", "seeker", "scholar", "youth"];
const AGE_TONE: Record<AgeGroup, string> = {
  little: "var(--color-leaf)",
  seeker: "var(--color-peacock)",
  scholar: "var(--color-saffron)",
  youth: "var(--color-clay)",
};

function AgeGate() {
  const navigate = useNavigate();
  const profile = useAppStore((s) => s.profile);
  const setAge = useAppStore((s) => s.setAge);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const t = useT();

  if (profile.onboarded && profile.ageGroup) {
    return <Navigate to="/home" />;
  }

  function pick(age: AgeGroup) {
    setAge(age);
    void navigate({ to: "/avatar" });
  }

  return (
    <main className="mandala-wash min-h-dvh px-4 py-6 sm:px-5 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <div className="rise-in flex items-start justify-between gap-4">
          <Wordmark />
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setLanguage(profile.language === "en" ? "hi" : "en")}
              className="flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs font-medium text-muted hover:text-ink"
              title={t("language")}
            >
              <Languages className="size-3.5" />
              {profile.language === "en" ? "हिं" : "EN"}
            </button>
            <a href="/login" className="text-sm text-muted underline-offset-4 hover:underline">
              {t("parentSignIn")}
            </a>
          </div>
        </div>

        <header className="rise-in rise-in-1 mt-6 max-w-xl sm:mt-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-saffron uppercase">
            {t("howOldKicker")}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold sm:text-5xl">
            {t("howOldTitle")}
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">{t("howOldBody")}</p>
        </header>

        <ul className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {ORDER.map((age, i) => {
            const meta = AGE_META[age];
            return (
              <li key={age} className={cn("rise-in", `rise-in-${i + 2}`)}>
                <button
                  type="button"
                  onClick={() => pick(age)}
                  className="kind-card group flex h-full w-full overflow-hidden rounded-2xl bg-paper text-left shadow-card transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-lift active:scale-[0.99] sm:flex-col"
                  style={{ "--kind-color": AGE_TONE[age] } as React.CSSProperties}
                >
                  <div className="relative h-24 w-28 shrink-0 overflow-hidden sm:aspect-[4/3] sm:h-auto sm:w-full">
                    <img
                      src={meta.art}
                      alt=""
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-center p-3 sm:p-4">
                    <p
                      className="text-[11px] font-semibold tracking-wide uppercase sm:text-xs"
                      style={{ color: AGE_TONE[age] }}
                    >
                      {meta.range}
                    </p>
                    <h2 className="mt-0.5 font-display text-xl font-semibold sm:text-2xl">
                      {profile.language === "hi" ? meta.labelHi : meta.label}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-sm text-muted">
                      {profile.language === "hi" ? meta.promiseHi : meta.promise}
                    </p>
                    <span
                      className="mt-2 inline-flex items-center gap-1 text-sm font-semibold sm:mt-4"
                      style={{ color: AGE_TONE[age] }}
                    >
                      {t("beginHere")}
                      <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>

        <p className="mt-6 text-center text-xs text-muted sm:mt-8">{t("worksOffline")}</p>
      </div>
    </main>
  );
}
