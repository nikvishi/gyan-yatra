import { useState } from "react";
import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { buildPractice, findTopic, SUBJECT_META } from "@/lib/curriculum";
import { useAppStore } from "@/lib/store";
import { playComplete } from "@/lib/audio";
import { useLanguage, useT, localize } from "@/lib/i18n";
import { QuizPlay } from "@/components/games/quiz";
import { RewardOverlay } from "@/components/reward-overlay";
import { Chip } from "@/components/ui/badge";
import type { PlayFinish } from "@/components/games/types";

export const Route = createFileRoute("/practice/$topicId")({ component: PracticePage });

function PracticePage() {
  const { topicId } = Route.useParams();
  const navigate = useNavigate();
  const profile = useAppStore((s) => s.profile);
  const recordResult = useAppStore((s) => s.recordResult);
  const recordMistake = useAppStore((s) => s.recordMistake);
  const lang = useLanguage();
  const t = useT();
  const found = findTopic(topicId);
  // One round per visit; "practise again" remounts with a new key for fresh questions.
  const [round, setRound] = useState(0);
  const [questions, setQuestions] = useState(() => (found ? buildPractice(found.topic) : []));
  const [reward, setReward] = useState<PlayFinish | null>(null);

  if (!profile.onboarded) return <Navigate to="/" />;
  if (!found || questions.length === 0) return <Navigate to="/study" />;

  const { grade, subject, topic } = found;
  const meta = SUBJECT_META[subject];

  function finish(r: PlayFinish) {
    playComplete();
    recordResult({
      activityId: topic.id,
      stars: r.stars,
      score: r.score,
      maxScore: r.maxScore,
      completedAt: new Date().toISOString(),
    });
    setReward(r);
  }

  return (
    <main className="mandala-wash min-h-dvh px-4 pb-16 pt-4">
      <div className="mx-auto max-w-lg">
        <div className="mb-5 flex items-center gap-3">
          <Link to="/study" className="grid size-11 place-items-center rounded-md bg-paper shadow-card" aria-label="Back">
            <ArrowLeft className="size-5" />
          </Link>
          <div>
            <Chip tone={meta.tone === "marigold" ? "marigold" : meta.tone}>
              {t("classLabel")} {grade} · {lang === "hi" ? meta.titleHi : meta.title}
            </Chip>
            <h1 className="font-display text-2xl font-semibold leading-tight">
              {localize(lang, topic.title, topic.titleHi)}
            </h1>
          </div>
        </div>

        <QuizPlay
          key={round}
          questions={questions}
          age={profile.ageGroup ?? undefined}
          onAnswer={(index, correct) => {
            if (!correct && questions[index]) recordMistake(topic.id, questions[index]);
          }}
          onFinish={finish}
        />
      </div>

      {reward && (
        <RewardOverlay
          title={localize(lang, topic.title, topic.titleHi)}
          stars={reward.stars}
          score={reward.score}
          maxScore={reward.maxScore}
          newBadges={[]}
          onAgain={() => {
            setQuestions(buildPractice(topic));
            setRound((n) => n + 1);
            setReward(null);
          }}
          onHome={() => {
            setReward(null);
            void navigate({ to: "/study" });
          }}
        />
      )}
    </main>
  );
}
