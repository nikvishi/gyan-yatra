import type { AgeGroup, QuizQuestion } from "@/lib/types";

function ri(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pack(prompt: string, answer: number | string, distractors: (number | string)[], explain: string): QuizQuestion {
  const seen = new Set([String(answer)]);
  const unique: (number | string)[] = [];
  for (const d of distractors) {
    const label = String(d);
    if (!seen.has(label)) {
      seen.add(label);
      unique.push(d);
    }
  }
  // A collision between two distractors (or a distractor and the answer) can leave
  // fewer than 3 unique wrong choices — pad with nearby numeric offsets so every
  // question still shows 4 distinct options instead of a visually duplicate pair.
  let offset = 1;
  while (unique.length < 3 && typeof answer === "number") {
    const candidate = answer + offset * (offset % 2 === 0 ? 1 : -1);
    const label = String(candidate);
    if (!seen.has(label)) {
      seen.add(label);
      unique.push(candidate);
    }
    offset++;
  }
  const labels = shuffle([answer, ...unique.slice(0, 3)].map(String));
  return {
    prompt,
    choices: labels,
    correctIndex: labels.indexOf(String(answer)),
    explain,
  };
}

function littleQuestion(): QuizQuestion {
  const kind = ri(0, 3);
  if (kind === 0) {
    const a = ri(1, 9);
    const b = ri(1, 9);
    return pack(`${a} + ${b} = ?`, a + b, [a + b + 1, a + b - 1, a + b + 2], `${a} plus ${b} is ${a + b}.`);
  }
  if (kind === 1) {
    const a = ri(5, 12);
    const b = ri(1, a);
    return pack(`${a} − ${b} = ?`, a - b, [a - b + 1, a - b - 1, a + b], `${a} take away ${b} leaves ${a - b}.`);
  }
  if (kind === 2) {
    const a = ri(2, 6);
    const b = ri(2, 5);
    return pack(`${a} + ${b} + 1 = ?`, a + b + 1, [a + b, a + b + 2, a + 1], `Add ${a} and ${b}, then one more.`);
  }
  const n = ri(4, 10);
  return pack(`What is 1 more than ${n}?`, n + 1, [n, n - 1, n + 2], `The next number after ${n} is ${n + 1}.`);
}

function seekerQuestion(): QuizQuestion {
  const kind = ri(0, 4);
  if (kind === 0) {
    const a = ri(2, 12);
    const b = ri(2, 12);
    return pack(`${a} × ${b} = ?`, a * b, [a * b + a, a * (b - 1), a + b], `${a} groups of ${b} make ${a * b}.`);
  }
  if (kind === 1) {
    const b = ri(2, 10);
    const q = ri(2, 10);
    const a = b * q;
    return pack(`${a} ÷ ${b} = ?`, q, [q + 1, q - 1, a - b], `${b} goes into ${a} exactly ${q} times.`);
  }
  if (kind === 2) {
    const n = ri(3, 12);
    return pack(`What is ${n} × 10?`, n * 10, [n * 11, n + 10, n * 5], `Multiply by 10: write ${n} and a zero → ${n * 10}.`);
  }
  if (kind === 3) {
    const a = ri(4, 9);
    const b = ri(4, 9);
    const c = ri(2, 6);
    return pack(`${a} × ${b} − ${c} = ?`, a * b - c, [a * b + c, a * (b - 1), a + b - c], `Do ${a} × ${b} first (${a * b}), then subtract ${c}.`);
  }
  const a = ri(12, 48);
  const b = ri(6, 18);
  return pack(`${a} + ${b} = ?`, a + b, [a + b + 10, a - b, a + b - 1], `${a} + ${b} = ${a + b}.`);
}

function scholarQuestion(): QuizQuestion {
  const kind = ri(0, 5);
  if (kind === 0) {
    const a = ri(2, 8);
    const b = ri(2, 9);
    const c = ri(2, 6);
    const ans = a + b * c;
    return pack(`${a} + ${b} × ${c} = ?`, ans, [(a + b) * c, a + b + c, b * c], `BODMAS: multiply first. ${b} × ${c} = ${b * c}, then + ${a} = ${ans}.`);
  }
  if (kind === 1) {
    const a = ri(3, 9);
    const b = ri(2, 8);
    const c = ri(2, 5);
    const ans = (a + b) * c;
    return pack(`(${a} + ${b}) × ${c} = ?`, ans, [a + b * c, a * c + b, a + b + c], `Brackets first: ${a}+${b}=${a + b}, times ${c} is ${ans}.`);
  }
  if (kind === 2) {
    const pct = [10, 20, 25, 50][ri(0, 3)];
    const base = pct === 25 ? ri(2, 8) * 4 : ri(2, 12) * 10;
    const ans = (pct / 100) * base;
    return pack(`${pct}% of ${base} = ?`, ans, [base - pct, (pct / 10) * base, base / pct], `${pct}% means ${pct}/100 × ${base} = ${ans}.`);
  }
  if (kind === 3) {
    const pairs: [string, string, string][] = [
      ["1/2 + 1/4", "3/4", "2/6"],
      ["1/3 + 1/6", "1/2", "2/9"],
      ["3/4 − 1/4", "1/2", "2/4"],
      ["2/5 + 1/5", "3/5", "3/10"],
      ["1/2 + 1/3", "5/6", "2/5"],
    ];
    const [p, a, d] = pairs[ri(0, pairs.length - 1)];
    return pack(`${p} = ?`, a, [d, "1", "2/3"], `Find a common denominator, then add or subtract the numerators.`);
  }
  if (kind === 4) {
    const a = ri(12, 36);
    const b = ri(2, 6);
    const c = ri(2, 5);
    const ans = a - b * c;
    return pack(`${a} − ${b} × ${c} = ?`, ans, [ (a - b) * c, a - b - c, b * c], `Multiply first: ${b}×${c}=${b * c}. ${a} − that is ${ans}.`);
  }
  const price = ri(4, 12) * 10;
  const off = [10, 20, 25][ri(0, 2)];
  const ans = price - (price * off) / 100;
  return pack(`A ₹${price} book at ${off}% off costs?`, ans, [price - off, (price * off) / 100, price + off], `${off}% of ${price} is ${(price * off) / 100}, so you pay ₹${ans}.`);
}

function youthQuestion(): QuizQuestion {
  const kind = ri(0, 4);
  if (kind === 0) {
    // Simple interest: I = P × R × T / 100
    const p = ri(2, 20) * 1000;
    const r = [5, 6, 8, 10, 12][ri(0, 4)];
    const t = ri(1, 4);
    const ans = (p * r * t) / 100;
    return pack(
      `Simple interest on ₹${p} at ${r}% for ${t} year${t > 1 ? "s" : ""} = ?`,
      ans,
      [ans + p * (r / 100), ans / t, p * (r / 100)],
      `I = P×R×T/100 = ${p}×${r}×${t}/100 = ₹${ans}.`,
    );
  }
  if (kind === 1) {
    const total = ri(3, 12) * 10000;
    const pct = [10, 15, 20, 25, 30][ri(0, 4)];
    const ans = (total * pct) / 100;
    return pack(
      `If you save ${pct}% of a ₹${total} salary, how much is saved?`,
      ans,
      [total - ans, ans * 2, total / pct],
      `${pct}% of ${total} = ${pct}/100 × ${total} = ₹${ans}.`,
    );
  }
  if (kind === 2) {
    const speed = ri(4, 12) * 10;
    const time = ri(2, 6);
    const ans = speed * time;
    return pack(
      `A train runs at ${speed} km/h for ${time} hours. Distance covered?`,
      `${ans} km`,
      [`${ans + speed} km`, `${speed + time} km`, `${ans - time} km`],
      `Distance = speed × time = ${speed} × ${time} = ${ans} km.`,
    );
  }
  if (kind === 3) {
    const a = ri(2, 9);
    const b = ri(2, 9);
    const total = ri(2, 8) * (a + b);
    const share = (total / (a + b)) * a;
    return pack(
      `₹${total} is split in the ratio ${a}:${b}. The larger share (if ${a}>${b} is false, still the first part) is?`,
      share,
      [total - share, total / 2, share / 2],
      `Each part = total ÷ (${a}+${b}). First share = ${a} × that unit = ₹${share}.`,
    );
  }
  const base = ri(2, 9) * 100;
  const pct = [10, 20, 25][ri(0, 2)];
  const ans = base + (base * pct) / 100;
  return pack(
    `A ₹${base} stock rises ${pct}%. New price?`,
    ans,
    [base - (base * pct) / 100, base * pct, ans + pct],
    `${pct}% of ${base} is ${(base * pct) / 100}. New price = ${base} + that = ₹${ans}.`,
  );
}

export function nextMathQuestion(age: AgeGroup): QuizQuestion {
  if (age === "little") return littleQuestion();
  if (age === "seeker") return seekerQuestion();
  if (age === "youth") return youthQuestion();
  return scholarQuestion();
}

export function mathBatch(age: AgeGroup, n: number): QuizQuestion[] {
  return Array.from({ length: n }, () => nextMathQuestion(age));
}
