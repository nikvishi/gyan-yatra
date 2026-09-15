import type { Profile, Progress } from "./types";

/**
 * Versioned offline save (localStorage).
 * Mirrors the Flutter Hive/Isar contract: everything plays without a network.
 */
export const SAVE_VERSION = 3;
const KEY = "gyan-yatra.save";
const BACKUP_KEY = "gyan-yatra.save.bak";

export const defaultProfile: Profile = {
  name: "",
  ageGroup: null,
  avatarId: "mora",
  onboarded: false,
  language: "en",
  grade: null,
  unlockAll: false,
  carColor: "car-saffron",
  avatarFrame: "frame-none",
};

export const defaultProgress: Progress = {
  xp: 0,
  stars: 0,
  coins: 0,
  streak: 0,
  lastPlayDate: null,
  completed: {},
  badges: [],
  missionSteps: {},
  dailyDate: null,
  dailyId: null,
  dailyDone: false,
  dailyStreak: 0,
  mistakes: {},
  lastReviseDate: null,
  newToday: { date: null, count: 0 },
  streakFreezes: 0,
  owned: ["car-saffron", "frame-none"],
  planBonusDate: null,
};

export type SaveBlob = {
  version: number;
  profile: Profile;
  progress: Progress;
};

export function defaultSave(): SaveBlob {
  return {
    version: SAVE_VERSION,
    profile: { ...defaultProfile },
    progress: {
      ...defaultProgress,
      completed: {},
      badges: [],
      missionSteps: {},
      mistakes: {},
      newToday: { date: null, count: 0 },
      owned: [...defaultProgress.owned],
    },
  };
}

function migrate(raw: SaveBlob): SaveBlob {
  const next = { ...raw };
  if (next.version < 1) next.version = 1;
  next.profile = { ...defaultProfile, ...next.profile };
  next.progress = {
    ...defaultProgress,
    ...next.progress,
    completed: next.progress.completed ?? {},
    badges: next.progress.badges ?? [],
    missionSteps: next.progress.missionSteps ?? {},
    coins: next.progress.coins ?? 0,
    dailyDate: next.progress.dailyDate ?? null,
    dailyId: next.progress.dailyId ?? null,
    dailyDone: next.progress.dailyDone ?? false,
    dailyStreak: next.progress.dailyStreak ?? 0,
    mistakes: next.progress.mistakes ?? {},
    lastReviseDate: next.progress.lastReviseDate ?? null,
    newToday: next.progress.newToday ?? { date: null, count: 0 },
    streakFreezes: next.progress.streakFreezes ?? 0,
    owned: next.progress.owned ?? [...defaultProgress.owned],
    planBonusDate: next.progress.planBonusDate ?? null,
  };
  next.version = SAVE_VERSION;
  return next;
}

export function loadSave(): SaveBlob {
  if (typeof window === "undefined") return defaultSave();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw) as SaveBlob;
    if (!parsed || typeof parsed !== "object") return defaultSave();
    return migrate({ ...defaultSave(), ...parsed });
  } catch {
    try {
      const bak = window.localStorage.getItem(BACKUP_KEY);
      if (bak) return migrate(JSON.parse(bak) as SaveBlob);
    } catch {
      /* fall through */
    }
    return defaultSave();
  }
}

export function writeSave(save: SaveBlob): void {
  if (typeof window === "undefined") return;
  try {
    const prev = window.localStorage.getItem(KEY);
    if (prev) window.localStorage.setItem(BACKUP_KEY, prev);
    window.localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    /* private mode / quota — keep playing in memory */
  }
}

/** Local calendar day so the daily challenge flips at midnight where the child lives. */
export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
