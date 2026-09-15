import { useState } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ChevronRight, GraduationCap, Infinity as InfinityIcon } from "lucide-react";
import { curriculumFor, GRADES, SUBJECT_META, type Grade, type SubjectId } from "@/lib/curriculum";
import { useAppStore } from "@/lib/store";
import { useLanguage, useT, localize } from "@/lib/i18n";
import { Shell } from "@/components/shell";
import { StarRow } from "@/components/stars";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/study")({ component: StudyPage });

function ClassPicker({ current, onPick }: { current: number | null; onPick: (g: Grade) => void }) {
  const t = useT();
  return (
    <div>
      <div className="kind-card kind-story rounded-2xl bg-paper p-5 shadow-card">
        <GraduationCap className="size-9 text-peacock" />
        <h1 className="mt-3 font-display text-3xl font-semibold">{t("chooseClass")}</h1>
        <p className="mt-1 text-sm text-muted">{t("chooseClassBody")}</p>
      </div>
      <ul className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4">
        {GRADES.map((g, i) => (
          <li key={g} className={cn("rise-in", `rise-in-${Math.min(5, (i % 5) + 1)}`)}>
            <button
              type="button"
              onClick={() => onPick(g)}
              className={cn(
                "flex w-full flex-col items-center rounded-2xl bg-paper py-4 shadow-card transition-transform duration-200 hover:-translate-y-0.5 active:scale-95",
                current === g && "ring-2 ring-saffron",
              )}
            >
              <span className="text-xs font-medium text-muted">{t("classLabel")}</span>
              <span className="font-display text-3xl font-semibold text-saffron">{g}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StudyPage() {
  const profile = useAppStore((s) => s.profile);
  const progress = useAppStore((s) => s.progress);
  const setGrade = useAppStore((s) => s.setGrade);
  const lang = useLanguage();
  const t = useT();
  const [picking, setPicking] = useState(false);
  const [subjectId, setSubjectId] = useState<SubjectId | null>(null);

  if (!profile.onboarded) return <Navigate to="/" />;

  if (!profile.grade || picking) {
    return (
      <Shell>
        <ClassPicker
          current={profile.grade}
          onPick={(g) => {
            setGrade(g);
            setPicking(false);
            setSubjectId(null);
          }}
        />
      </Shell>
    );
  }

  const grade = profile.grade as Grade;
  const subjects = curriculumFor(grade);
  const active = subjects.find((s) => s.id === subjectId) ?? subjects[0];
  const meta = SUBJECT_META[active.id];
  const color = `var(--color-${meta.tone})`;
  const doneCount = active.topics.filter((tp) => progress.completed[tp.id]).length;

  return (
    <Shell>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{t("studyTitle")}</p>
          <h1 className="font-display text-3xl font-semibold">
            {t("classLabel")} {grade}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted hover:text-ink"
        >
          {t("changeClass")}
        </button>
      </div>

      <div className="-mx-4 mt-5 overflow-x-auto px-4 pb-1">
        <div className="flex w-max gap-2">
          {subjects.map((s) => {
            const m = SUBJECT_META[s.id];
            const Icon = m.icon;
            const on = s.id === active.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSubjectId(s.id)}
                className={cn(
                  "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-card transition-all duration-200",
                  on ? "text-paper" : "bg-paper text-ink",
                )}
                style={on ? { backgroundColor: `var(--color-${m.tone})` } : undefined}
              >
                <Icon className="size-4" />
                {lang === "hi" ? m.titleHi : m.title}
              </button>
            );
          })}
        </div>
      </div>

      <section
        className="kind-card mt-5 rounded-2xl bg-paper p-4 shadow-card"
        style={{ "--kind-color": color } as React.CSSProperties}
      >
        <div className="flex items-center gap-3">
          <span className="kind-icon grid size-12 place-items-center rounded-2xl">
            <meta.icon className="size-6" />
          </span>
          <div className="flex-1">
            <h2 className="font-display text-2xl font-semibold">{lang === "hi" ? meta.titleHi : meta.title}</h2>
            <p className="text-xs text-muted">
              {doneCount}/{active.topics.length} {t("topicsLabel")}
              {active.id === "math" && (
                <span className="ml-2 inline-flex items-center gap-1 font-medium" style={{ color }}>
                  <InfinityIcon className="size-3.5" />
                  {t("endlessQuestions")}
                </span>
              )}
            </p>
          </div>
        </div>
      </section>

      <ol className="relative mt-5 grid gap-3 pl-5">
        <span className="absolute top-3 bottom-3 left-[1.35rem] w-0.5 rounded-full bg-ink/10" aria-hidden />
        {active.topics.map((tp, i) => {
          const result = progress.completed[tp.id];
          return (
            <li key={tp.id} className={cn("relative rise-in", `rise-in-${Math.min(5, i + 1)}`)}>
              <Link
                to="/practice/$topicId"
                params={{ topicId: tp.id }}
                className="flex items-center gap-3 rounded-2xl bg-paper p-3 shadow-card transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.99]"
              >
                <span
                  className="relative z-10 grid size-9 shrink-0 place-items-center rounded-full font-display text-sm font-semibold text-paper shadow-card"
                  style={{ backgroundColor: result ? "var(--color-leaf)" : color }}
                >
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{localize(lang, tp.title, tp.titleHi)}</span>
                  {result ? (
                    <StarRow value={result.stars} size="sm" />
                  ) : (
                    <span className="text-xs text-muted">{t("practice")}</span>
                  )}
                </span>
                <ChevronRight className="size-5 text-muted" />
              </Link>
            </li>
          );
        })}
      </ol>
      <p className="mt-6 text-center text-xs text-muted">{t("contentNote")}</p>
    </Shell>
  );
}
