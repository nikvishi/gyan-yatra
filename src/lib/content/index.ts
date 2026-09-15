import { Flag, Gamepad2, LibraryBig, PuzzleIcon, type LucideIcon } from "lucide-react";
import type { Activity, ActivityKind, AgeGroup } from "@/lib/types";
import { LITTLE } from "./little";
import { SEEKER } from "./seeker";
import { SCHOLAR } from "./scholar";
import { YOUTH } from "./youth";
import { ARCADE } from "./arcade";
import { PICTURE } from "./picture";
import { SWIPE } from "./swipe";

export { AVATARS, avatarById } from "./avatars";
export { BADGES } from "./badges";
export { nextMathQuestion, mathBatch } from "./math";
export { pickDailyId, classroomCode } from "../daily";

export const ALL_ACTIVITIES: Activity[] = [
  ...ARCADE,
  ...LITTLE,
  ...SEEKER,
  ...SCHOLAR,
  ...YOUTH,
  ...PICTURE,
  ...SWIPE,
];

export function activitiesFor(age: AgeGroup, kind?: ActivityKind): Activity[] {
  return ALL_ACTIVITIES.filter((a) => a.age === age && (!kind || a.kind === kind));
}

export function activityById(id: string): Activity | undefined {
  return ALL_ACTIVITIES.find((a) => a.id === id);
}

export function isUnlocked(
  activity: Activity,
  stars: number,
  dailyId?: string | null,
  unlockAll = false,
): boolean {
  if (unlockAll) return true;
  if (dailyId && activity.id === dailyId) return true;
  return stars >= (activity.unlockStars ?? 0);
}

export const KIND_META: Record<
  ActivityKind,
  {
    label: string;
    singular: string;
    art: string;
    blurb: string;
    icon: LucideIcon;
    tone: "saffron" | "peacock" | "leaf" | "clay";
  }
> = {
  mission: {
    label: "Missions",
    singular: "Mission",
    art: "/art/cat-missions.jpg",
    blurb: "Linked quests. Finish the steps, earn a badge.",
    icon: Flag,
    tone: "clay",
  },
  game: {
    label: "Games",
    singular: "Game",
    art: "/art/cat-games.jpg",
    blurb: "Math Racing, the bazaar, memory, and the market.",
    icon: Gamepad2,
    tone: "saffron",
  },
  story: {
    label: "Stories",
    singular: "Story",
    art: "/art/cat-stories.jpg",
    blurb: "Folk tales and true lives, then a question.",
    icon: LibraryBig,
    tone: "peacock",
  },
  puzzle: {
    label: "Puzzles",
    singular: "Puzzle",
    art: "/art/cat-puzzles.jpg",
    blurb: "Mazes, villages, patterns, and timelines.",
    icon: PuzzleIcon,
    tone: "leaf",
  },
};

export function starsFromScore(score: number, max: number): number {
  if (max <= 0) return 0;
  const ratio = score / max;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.65) return 2;
  if (ratio >= 0.4) return 1;
  return 0;
}

export function levelFromXp(xp: number): { level: number; into: number; need: number } {
  const need = 200;
  const level = Math.floor(xp / need) + 1;
  const into = xp % need;
  return { level, into, need };
}
