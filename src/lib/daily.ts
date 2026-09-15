import type { AgeGroup } from "./types";

/** Arcade + evergreen trails that can be today's challenge. */
const POOLS: Record<AgeGroup, string[]> = {
  little: [
    "little-race",
    "little-market",
    "little-cook",
    "little-maze",
    "little-village",
    "little-rangoli",
    "little-count",
    "little-riddles",
  ],
  seeker: [
    "seeker-race",
    "seeker-market",
    "seeker-cook",
    "seeker-maze",
    "seeker-village",
    "seeker-bazaar",
    "seeker-map",
    "seeker-sequence",
  ],
  scholar: [
    "scholar-race",
    "scholar-market",
    "scholar-cook",
    "scholar-maze",
    "scholar-village",
    "scholar-constitution",
    "scholar-sequence",
    "scholar-logic",
  ],
  youth: [
    "youth-race",
    "youth-market",
    "youth-cook",
    "youth-maze",
    "youth-village",
    "youth-currentaffairs",
    "youth-aptitude",
    "youth-finance",
  ],
};

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function pickDailyId(age: AgeGroup, date: string): string {
  const pool = POOLS[age];
  return pool[hash(`${date}:${age}`) % pool.length];
}

/**
 * A 4-digit code, deterministic from (date, age band). Since the day's
 * challenge is already the same for every device on the same date and age
 * band (see pickDailyId above), this is just a friendly, memorable way for
 * a teacher to say "we're all doing the same one today" — there is no
 * server, so it does not actually join or sync devices.
 */
export function classroomCode(age: AgeGroup, date: string): string {
  return String(hash(`classroom:${date}:${age}`) % 10000).padStart(4, "0");
}
