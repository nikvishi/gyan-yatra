import { test } from "node:test";
import assert from "node:assert/strict";
import { GENERATORS, MATH_TOPICS } from "../src/lib/curriculum/math-gen.ts";
import { PRIMARY } from "../src/lib/curriculum/bank-primary.ts";
import { MIDDLE } from "../src/lib/curriculum/bank-middle.ts";
import { SECONDARY } from "../src/lib/curriculum/bank-secondary.ts";
import { SENIOR } from "../src/lib/curriculum/bank-senior.ts";

const BANKS = [...PRIMARY, ...MIDDLE, ...SECONDARY, ...SENIOR];
const EXPECTED = (grade) =>
  grade <= 5
    ? ["english", "hindi", "evs"]
    : grade <= 10
      ? ["science", "sst", "english", "hindi"]
      : ["physics", "chemistry", "biology", "english"];

test("every class 1-12 has at least 5 maths topics wired to a real generator", () => {
  for (let g = 1; g <= 12; g++) {
    const topics = MATH_TOPICS[g];
    assert.ok(topics && topics.length >= 5, `class ${g} maths topics`);
    for (const [k, , , gen] of topics) assert.ok(GENERATORS[gen], `class ${g} ${k} -> ${gen}`);
    assert.equal(new Set(topics.map((t) => t[0])).size, topics.length, `class ${g} maths keys unique`);
  }
});

test("maths generators always give 4 distinct, well-formed options", () => {
  for (const [id, gen] of Object.entries(GENERATORS)) {
    for (let i = 0; i < 500; i++) {
      const q = gen();
      assert.equal(q.choices.length, 4, id);
      assert.equal(new Set(q.choices).size, 4, `${id}: ${q.choices}`);
      assert.equal(q.correctIndex, 0, id);
      assert.ok(q.prompt && q.promptHi && q.explain, id);
      assert.doesNotMatch(q.prompt + q.choices.join("|"), /NaN|undefined|Infinity|None of these/, `${id}: ${q.prompt}`);
    }
  }
});

test("every class has each expected core subject with 3+ topics", () => {
  for (let g = 1; g <= 12; g++) {
    for (const subject of EXPECTED(g)) {
      const bank = BANKS.filter((b) => b.grade === g && b.subject === subject);
      assert.equal(bank.length, 1, `class ${g} ${subject} defined once`);
      assert.ok(bank[0].topics.length >= 3, `class ${g} ${subject} topics`);
      assert.equal(new Set(bank[0].topics.map((t) => t.k)).size, bank[0].topics.length, `class ${g} ${subject} keys unique`);
    }
  }
});

test("hand-written questions have 4 distinct non-empty options", () => {
  let count = 0;
  for (const b of BANKS) {
    for (const t of b.topics) {
      assert.ok(t.q.length >= 5, `${b.grade}-${b.subject}-${t.k} size`);
      for (const q of t.q) {
        const opts = q.slice(1, 5);
        assert.ok(q[0].trim(), `${b.grade}-${b.subject}-${t.k} prompt`);
        assert.ok(opts.every((o) => typeof o === "string" && o.trim()), `${b.grade}-${t.k}: ${q[0]}`);
        assert.equal(new Set(opts).size, 4, `${b.grade}-${t.k}: ${q[0]}`);
        count++;
      }
    }
  }
  assert.ok(count >= 600, `bank size ${count}`);
});
