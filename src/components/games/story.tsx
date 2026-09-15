import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Activity, AgeGroup } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/badge";
import { useLanguage, useT, localize } from "@/lib/i18n";
import { QuizPlay } from "./quiz";
import type { PlayFinish } from "./types";

export function StoryPlay({
  story,
  onFinish,
  age,
  onAnswer,
}: {
  story: NonNullable<Activity["story"]>;
  onFinish: (r: PlayFinish) => void;
  age?: AgeGroup;
  onAnswer?: (index: number, correct: boolean) => void;
}) {
  const [page, setPage] = useState(0);
  const [quizOn, setQuizOn] = useState(false);
  const lang = useLanguage();
  const t = useT();
  const last = page === story.pages.length - 1;
  const p = story.pages[page];

  if (quizOn) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm font-medium text-muted">{t("aQuestionFromTale")}</p>
        <QuizPlay questions={story.quiz} onFinish={onFinish} age={age} onAnswer={onAnswer} />
      </div>
    );
  }

  const title = localize(lang, story.title, story.titleHi);
  const kicker = localize(lang, p.kicker, p.kickerHi);
  const body = localize(lang, p.body, p.bodyHi);

  return (
    <article className="flex flex-col gap-5">
      <header>
        <Chip tone="saffron">{story.origin}</Chip>
        <h2 className="mt-3 font-display text-3xl font-semibold">{title}</h2>
      </header>
      {story.image && (
        <div className="overflow-hidden rounded-xl shadow-card">
          <img src={story.image} alt="" className="aspect-[16/9] w-full object-cover" />
        </div>
      )}
      <div className="rounded-xl bg-paper p-5 shadow-card sm:p-7">
        {kicker && (
          <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-saffron uppercase">
            {kicker}
          </p>
        )}
        <p className="text-lg leading-relaxed">{body}</p>
      </div>
      <p className="text-center text-sm tabular-nums text-muted">
        {page + 1} / {story.pages.length}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="lg"
          className="flex-1"
          disabled={page === 0}
          onClick={() => setPage((n) => Math.max(0, n - 1))}
        >
          <ChevronLeft className="size-4" />
          {t("backButton")}
        </Button>
        {last ? (
          <Button size="lg" className="flex-1" onClick={() => setQuizOn(true)}>
            {t("whatDidYouLearn")}
            <ChevronRight className="size-4" />
          </Button>
        ) : (
          <Button size="lg" className="flex-1" onClick={() => setPage((n) => n + 1)}>
            {t("nextPage")}
            <ChevronRight className="size-4" />
          </Button>
        )}
      </div>
    </article>
  );
}
