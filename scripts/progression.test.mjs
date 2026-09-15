import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, dueMistakes, scheduleReview } from "../src/lib/revise.ts";
import { bumpStreak } from "../src/lib/streak.ts";

const q = { prompt: "2+2?", choices: ["4", "3"], correctIndex: 0, explain: "" };
const entry = { activityId: "a", question: q, box: 0, due: "2026-01-01" };

test("addDays crosses month and year boundaries", () => {
  assert.equal(addDays("2026-01-31", 1), "2026-02-01");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
});

test("correct reviews climb the 1/3/7/14 day ladder, then graduate", () => {
  let e = scheduleReview(entry, true, "2026-01-01");
  assert.deepEqual([e.box, e.due], [1, "2026-01-04"]);
  e = scheduleReview(e, true, "2026-01-04");
  assert.deepEqual([e.box, e.due], [2, "2026-01-11"]);
  e = scheduleReview(e, true, "2026-01-11");
  assert.deepEqual([e.box, e.due], [3, "2026-01-25"]);
  assert.equal(scheduleReview(e, true, "2026-01-25"), null);
});

test("a wrong review drops back to tomorrow", () => {
  const e = scheduleReview({ ...entry, box: 3 }, false, "2026-02-10");
  assert.deepEqual([e.box, e.due], [0, "2026-02-11"]);
});

test("dueMistakes only returns due items for the current age's activities", () => {
  const mistakes = {
    k1: { ...entry, due: "2026-03-01" },
    k2: { ...entry, due: "2026-03-05" },
    k3: { ...entry, activityId: "other", due: "2026-03-01" },
  };
  const due = dueMistakes(mistakes, "2026-03-02", new Set(["a"]));
  assert.deepEqual(due.map(([k]) => k), ["k1"]);
});

test("streak: same day holds, next day grows, a gap resets", () => {
  assert.deepEqual(bumpStreak("2026-04-10", 5, 0, "2026-04-10"), { streak: 5, freezes: 0 });
  assert.deepEqual(bumpStreak("2026-04-10", 5, 0, "2026-04-11"), { streak: 6, freezes: 0 });
  assert.deepEqual(bumpStreak("2026-04-10", 5, 0, "2026-04-13"), { streak: 1, freezes: 0 });
  assert.deepEqual(bumpStreak(null, 0, 0, "2026-04-13"), { streak: 1, freezes: 0 });
});

test("streak freezes cover missed days only when there are enough", () => {
  assert.deepEqual(bumpStreak("2026-04-10", 5, 1, "2026-04-12"), { streak: 6, freezes: 0 });
  assert.deepEqual(bumpStreak("2026-04-10", 5, 3, "2026-04-13"), { streak: 6, freezes: 1 });
  assert.deepEqual(bumpStreak("2026-04-10", 5, 1, "2026-04-13"), { streak: 1, freezes: 1 });
});
