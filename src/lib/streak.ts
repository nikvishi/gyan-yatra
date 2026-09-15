/** Advances the day streak; missed days are covered by streak freezes when available. */
export function bumpStreak(
  lastPlayDate: string | null,
  current: number,
  freezes: number,
  today: string,
): { streak: number; freezes: number } {
  if (lastPlayDate === today) return { streak: current, freezes };
  if (!lastPlayDate) return { streak: 1, freezes };
  const prev = new Date(`${lastPlayDate}T12:00:00`);
  const now = new Date(`${today}T12:00:00`);
  const diff = Math.round((now.getTime() - prev.getTime()) / 86_400_000);
  if (diff === 1) return { streak: current + 1, freezes };
  const missed = diff - 1;
  if (missed > 0 && freezes >= missed) return { streak: current + 1, freezes: freezes - missed };
  return { streak: 1, freezes };
}
