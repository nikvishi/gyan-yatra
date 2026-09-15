import type { AgeGroup, SequenceQuestion } from "@/lib/types";
import { QuizPlay } from "./quiz";
import type { PlayFinish } from "./types";

export function SequencePlay({
  items,
  onFinish,
  age,
  onAnswer,
}: {
  items: SequenceQuestion[];
  onFinish: (r: PlayFinish) => void;
  age?: AgeGroup;
  onAnswer?: (index: number, correct: boolean) => void;
}) {
  const questions = items.map((s) => ({
    prompt: `${s.prompt}\n${s.items.join("  →  ")}`,
    choices: s.choices,
    correctIndex: s.correctIndex,
    explain: s.explain,
  }));
  return <QuizPlay questions={questions} onFinish={onFinish} age={age} onAnswer={onAnswer} />;
}
