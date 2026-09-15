import type { MistakeEntry, QuizQuestion } from "./types";

/** Days until the next review after each correct answer (Leitner boxes). */
export const REVIEW_INTERVALS = [1, 3, 7, 14];

export function addDays(dateKey: string, days: number): string {
  const d = new Date(`${dateKey}T12:00:00`);
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function mistakeKey(activityId: string, q: QuizQuestion): string {
  return `${activityId}#${q.prompt}`;
}

/** Next state after a review, or null once the question has graduated. */
export function scheduleReview(
  entry: MistakeEntry,
  correct: boolean,
  today: string,
): MistakeEntry | null {
  if (!correct) return { ...entry, box: 0, due: addDays(today, REVIEW_INTERVALS[0]) };
  const box = entry.box + 1;
  if (box >= REVIEW_INTERVALS.length) return null;
  return { ...entry, box, due: addDays(today, REVIEW_INTERVALS[box]) };
}

export function dueMistakes(
  mistakes: Record<string, MistakeEntry>,
  today: string,
  activityIds: Set<string>,
): [string, MistakeEntry][] {
  return Object.entries(mistakes).filter(
    ([, m]) => m.due <= today && activityIds.has(m.activityId),
  );
}
