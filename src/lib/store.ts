import { create } from "zustand";
import type { ActivityResult, AgeGroup, Language, Profile, Progress, QuizQuestion } from "./types";
import { defaultSave, loadSave, todayKey, writeSave, type SaveBlob } from "./save";
import { pickDailyId } from "./daily";
import { addDays, mistakeKey, scheduleReview } from "./revise";
import { MAX_FREEZES, shopItem } from "./shop";
import { bumpStreak } from "./streak";
import { ageForGrade, type Grade } from "./curriculum";

export const PLAN_BONUS_COINS = 40;
export const REVISION_COINS = 15;

type AppState = SaveBlob & {
  hydrated: boolean;
  hydrate: () => void;
  setAge: (age: AgeGroup) => void;
  setAvatar: (avatarId: string) => void;
  setName: (name: string) => void;
  setLanguage: (language: Language) => void;
  setUnlockAll: (on: boolean) => void;
  setGrade: (grade: Grade) => void;
  finishOnboarding: () => void;
  ensureDaily: (age: AgeGroup) => void;
  recordResult: (result: ActivityResult, extraBadges?: string[]) => void;
  recordMistake: (activityId: string, question: QuizQuestion) => void;
  reviewMistake: (key: string, correct: boolean) => void;
  finishRevision: () => void;
  buyItem: (id: string) => boolean;
  equipItem: (id: string) => void;
  claimPlanBonus: () => void;
  completeMissionStep: (missionId: string, activityId: string) => void;
  awardBadge: (badgeId: string) => void;
  resetJourney: () => void;
};

function persist(partial: Partial<SaveBlob>, get: () => AppState) {
  const cur = get();
  writeSave({
    version: cur.version,
    profile: partial.profile ?? cur.profile,
    progress: partial.progress ?? cur.progress,
  });
}

export const useAppStore = create<AppState>((set, get) => ({
  ...defaultSave(),
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return;
    set({ ...loadSave(), hydrated: true });
  },

  setAge: (ageGroup) => {
    const profile: Profile = { ...get().profile, ageGroup };
    set({ profile });
    persist({ profile }, get);
    get().ensureDaily(ageGroup);
  },

  setAvatar: (avatarId) => {
    const profile: Profile = { ...get().profile, avatarId };
    set({ profile });
    persist({ profile }, get);
  },

  setName: (name) => {
    const profile: Profile = { ...get().profile, name: name.trim() };
    set({ profile });
    persist({ profile }, get);
  },

  setLanguage: (language) => {
    const profile: Profile = { ...get().profile, language };
    set({ profile });
    persist({ profile }, get);
  },

  setGrade: (grade) => {
    const ageGroup = ageForGrade(grade);
    const profile: Profile = { ...get().profile, grade, ageGroup };
    set({ profile });
    persist({ profile }, get);
    get().ensureDaily(ageGroup);
  },

  setUnlockAll: (unlockAll) => {
    const profile: Profile = { ...get().profile, unlockAll };
    set({ profile });
    persist({ profile }, get);
  },

  finishOnboarding: () => {
    const profile: Profile = { ...get().profile, onboarded: true };
    set({ profile });
    persist({ profile }, get);
    if (profile.ageGroup) get().ensureDaily(profile.ageGroup);
  },

  ensureDaily: (age) => {
    const { progress } = get();
    const today = todayKey();
    // Daily pool ids are age-prefixed; re-pick if the child switched age bands today.
    const matchesAge = progress.dailyId?.startsWith(`${age}-`) ?? false;
    if (progress.dailyDate === today && progress.dailyId && matchesAge) return;
    const yesterday = (() => {
      const d = new Date(`${today}T12:00:00`);
      d.setDate(d.getDate() - 1);
      return d.toISOString().slice(0, 10);
    })();
    const keepStreak = progress.dailyDate === yesterday && progress.dailyDone;
    const next: Progress = {
      ...progress,
      dailyDate: today,
      dailyId: pickDailyId(age, today),
      dailyDone: false,
      dailyStreak: keepStreak ? progress.dailyStreak : 0,
    };
    set({ progress: next });
    persist({ progress: next }, get);
  },

  recordResult: (result, extraBadges = []) => {
    const { progress } = get();
    const prev = progress.completed[result.activityId];
    const firstClear = !prev;
    const betterStars = Math.max(prev?.stars ?? 0, result.stars);
    const today = todayKey();
    const { streak, freezes } = bumpStreak(progress.lastPlayDate, progress.streak, progress.streakFreezes, todayKey());
    const newToday =
      progress.newToday.date === today
        ? { date: today, count: progress.newToday.count + (firstClear ? 1 : 0) }
        : { date: today, count: firstClear ? 1 : 0 };

    const isDaily = progress.dailyId === result.activityId && !progress.dailyDone;
    const dailyStreak = isDaily ? progress.dailyStreak + 1 : progress.dailyStreak;
    const coinGain = (firstClear ? 18 : 6) + result.stars * 8 + (isDaily ? 25 : 0);

    const badges = new Set([...progress.badges, ...extraBadges]);
    if (streak >= 3) badges.add("streak-3");
    if (streak >= 7) badges.add("streak-7");
    if (dailyStreak >= 3) badges.add("daily-spark");
    if (progress.coins + coinGain >= 200) badges.add("coin-pouch");

    const starDelta = firstClear
      ? result.stars + (isDaily ? 1 : 0)
      : Math.max(0, result.stars - (prev?.stars ?? 0));

    const next: Progress = {
      ...progress,
      xp: progress.xp + (firstClear ? result.stars * 20 + 30 : 10) + (isDaily ? 40 : 0),
      stars: progress.stars + starDelta,
      coins: progress.coins + coinGain,
      streak,
      streakFreezes: freezes,
      newToday,
      lastPlayDate: today,
      completed: {
        ...progress.completed,
        [result.activityId]: { ...result, stars: betterStars },
      },
      badges: [...badges],
      dailyDone: isDaily ? true : progress.dailyDone,
      dailyStreak,
    };
    set({ progress: next });
    persist({ progress: next }, get);
  },

  recordMistake: (activityId, question) => {
    const { progress } = get();
    const key = mistakeKey(activityId, question);
    const next: Progress = {
      ...progress,
      mistakes: {
        ...progress.mistakes,
        [key]: { activityId, question, box: 0, due: addDays(todayKey(), 1) },
      },
    };
    set({ progress: next });
    persist({ progress: next }, get);
  },

  reviewMistake: (key, correct) => {
    const { progress } = get();
    const entry = progress.mistakes[key];
    if (!entry) return;
    const mistakes = { ...progress.mistakes };
    const updated = scheduleReview(entry, correct, todayKey());
    if (updated) mistakes[key] = updated;
    else delete mistakes[key];
    const next: Progress = { ...progress, mistakes };
    set({ progress: next });
    persist({ progress: next }, get);
  },

  finishRevision: () => {
    const { progress } = get();
    const today = todayKey();
    const firstToday = progress.lastReviseDate !== today;
    const { streak, freezes } = bumpStreak(progress.lastPlayDate, progress.streak, progress.streakFreezes, todayKey());
    const next: Progress = {
      ...progress,
      lastReviseDate: today,
      lastPlayDate: today,
      streak,
      streakFreezes: freezes,
      coins: progress.coins + (firstToday ? REVISION_COINS : 0),
      xp: progress.xp + (firstToday ? 25 : 0),
    };
    set({ progress: next });
    persist({ progress: next }, get);
  },

  buyItem: (id) => {
    const { progress } = get();
    const item = shopItem(id);
    if (!item || progress.coins < item.price) return false;
    if (item.kind === "freeze") {
      if (progress.streakFreezes >= MAX_FREEZES) return false;
      const next: Progress = {
        ...progress,
        coins: progress.coins - item.price,
        streakFreezes: progress.streakFreezes + 1,
      };
      set({ progress: next });
      persist({ progress: next }, get);
      return true;
    }
    if (progress.owned.includes(id)) return false;
    const next: Progress = {
      ...progress,
      coins: progress.coins - item.price,
      owned: [...progress.owned, id],
    };
    set({ progress: next });
    persist({ progress: next }, get);
    get().equipItem(id);
    return true;
  },

  equipItem: (id) => {
    const item = shopItem(id);
    if (!item || item.kind === "freeze" || !get().progress.owned.includes(id)) return;
    const profile: Profile =
      item.kind === "car" ? { ...get().profile, carColor: id } : { ...get().profile, avatarFrame: id };
    set({ profile });
    persist({ profile }, get);
  },

  claimPlanBonus: () => {
    const { progress } = get();
    const today = todayKey();
    if (progress.planBonusDate === today) return;
    const next: Progress = {
      ...progress,
      planBonusDate: today,
      coins: progress.coins + PLAN_BONUS_COINS,
    };
    set({ progress: next });
    persist({ progress: next }, get);
  },

  completeMissionStep: (missionId, activityId) => {
    const { progress } = get();
    const cur = progress.missionSteps[missionId] ?? [];
    if (cur.includes(activityId)) return;
    const next: Progress = {
      ...progress,
      missionSteps: {
        ...progress.missionSteps,
        [missionId]: [...cur, activityId],
      },
    };
    set({ progress: next });
    persist({ progress: next }, get);
  },

  awardBadge: (badgeId) => {
    const { progress } = get();
    if (progress.badges.includes(badgeId)) return;
    const next: Progress = { ...progress, badges: [...progress.badges, badgeId] };
    set({ progress: next });
    persist({ progress: next }, get);
  },

  resetJourney: () => {
    const fresh = defaultSave();
    set({ ...fresh, hydrated: true });
    persist(fresh, get);
  },
}));
