import type { QuizQuestion } from "../types";

/**
 * Class-wise maths question generators. Every answer is computed, never typed,
 * so the bank is effectively endless and cannot contain a wrong key.
 */

export function ri(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffled<T>(items: T[]): T[] {
  const a = [...items];
  for (let k = a.length - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1));
    [a[k], a[j]] = [a[j], a[k]];
  }
  return a;
}

function coin(): boolean {
  return Math.random() < 0.5;
}

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

function fact(n: number): number {
  return n <= 1 ? 1 : n * fact(n - 1);
}

function comb(n: number, r: number): number {
  return fact(n) / (fact(r) * fact(n - r));
}

/** Wraps negatives in brackets so "5 + (-3)" reads clearly. */
function par(n: number): string {
  return n < 0 ? `(${n})` : String(n);
}

/** "3x + 4", "x - 2", "5x" */
function lin(a: number, b: number, v = "x"): string {
  const head = a === 1 ? v : a === -1 ? `-${v}` : `${a}${v}`;
  if (b === 0) return head;
  return `${head} ${b < 0 ? "-" : "+"} ${Math.abs(b)}`;
}

/** "2x² - 3x + 1" */
function quad(a: number, b: number, c: number): string {
  let s = `${a === 1 ? "" : a}x²`;
  if (b !== 0) s += ` ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}x`;
  if (c !== 0) s += ` ${c < 0 ? "-" : "+"} ${Math.abs(c)}`;
  return s;
}

function frac(n: number, d: number): string {
  const g = gcd(n, d);
  const [p, q] = [n / g, d / g];
  return q === 1 ? String(p) : `${p}/${q}`;
}

/** Builds a 4-option question; the correct answer is always first (the quiz shuffles). */
function mcq(
  prompt: string,
  promptHi: string,
  answer: number | string,
  distractors: (number | string)[],
  explain: string,
  explainHi: string,
): QuizQuestion {
  const seen = new Set([String(answer)]);
  const wrong: string[] = [];
  for (const d of distractors) {
    const s = String(d);
    if (!seen.has(s) && !/NaN|Infinity|undefined/.test(s)) {
      seen.add(s);
      wrong.push(s);
    }
  }
  if (typeof answer === "number") {
    const offsets = [1, 2, -1, 3, -2, 4, -3, 5, 6, 7, 8, 9, 10];
    for (const o of offsets) {
      if (wrong.length >= 3) break;
      const cand = answer + o;
      if (answer >= 0 && cand < 0) continue;
      const s = String(cand);
      if (!seen.has(s)) {
        seen.add(s);
        wrong.push(s);
      }
    }
  }
  for (const filler of ["None of these", "Cannot be found"]) {
    if (wrong.length < 3) wrong.push(filler);
  }
  return {
    prompt,
    promptHi,
    choices: [String(answer), ...wrong.slice(0, 3)],
    correctIndex: 0,
    explain,
    explainHi,
  };
}

/** Picks answer-plus-3 from a fixed pool of symbolic values like "1/2" or "√3". */
function fromPool(
  prompt: string,
  promptHi: string,
  answer: string,
  pool: string[],
  explain: string,
  explainHi: string,
): QuizQuestion {
  return mcq(prompt, promptHi, answer, shuffled(pool.filter((p) => p !== answer)), explain, explainHi);
}

const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 15, 17],
];

export const GENERATORS: Record<string, () => QuizQuestion> = {
  // ── Class 1 ────────────────────────────────────────────────────────────
  g1Count: () => {
    const n = ri(1, 10);
    const e = pick(["⭐", "🍎", "🌸", "🐟", "🎈"]);
    return mcq(
      `How many ${e} are there?\n${e.repeat(n)}`,
      `कितने ${e} हैं?\n${e.repeat(n)}`,
      n,
      [n + 1, n - 1, n + 2],
      `Count them one by one: ${n}.`,
      `एक-एक करके गिनो: ${n}।`,
    );
  },
  g1Add: () => {
    const a = ri(0, 9);
    const b = ri(1, 10 - a);
    const s = a + b;
    return mcq(`${a} + ${b} = ?`, `${a} + ${b} = ?`, s, [s + 1, s - 1, s + 2], `${a} and ${b} more make ${s}.`, `${a} में ${b} जोड़ो तो ${s} बनता है।`);
  },
  g1Sub: () => {
    const a = ri(2, 10);
    const b = ri(1, a);
    const d = a - b;
    return mcq(`${a} - ${b} = ?`, `${a} - ${b} = ?`, d, [d + 1, d + 2, a + b], `Take ${b} away from ${a}: ${d} left.`, `${a} में से ${b} घटाओ: ${d} बचे।`);
  },
  g1Biggest: () => {
    const nums = new Set<number>();
    while (nums.size < 4) nums.add(ri(1, 99));
    const list = [...nums];
    const ans = Math.max(...list);
    return mcq(
      `Which number is the biggest?\n${shuffled(list).join("   ")}`,
      `सबसे बड़ी संख्या कौन सी है?\n${shuffled(list).join("   ")}`,
      ans,
      list.filter((n) => n !== ans),
      `${ans} is more than the others.`,
      `${ans} बाकी सब से बड़ी है।`,
    );
  },
  g1Next: () => {
    const n = ri(2, 98);
    if (coin()) {
      return mcq(`Which number comes just after ${n}?`, `${n} के ठीक बाद कौन सी संख्या आती है?`, n + 1, [n - 1, n + 2, n + 10], `After ${n} comes ${n + 1}.`, `${n} के बाद ${n + 1} आती है।`);
    }
    return mcq(`Which number comes just before ${n}?`, `${n} से ठीक पहले कौन सी संख्या आती है?`, n - 1, [n + 1, n - 2, n + 10], `Before ${n} comes ${n - 1}.`, `${n} से पहले ${n - 1} आती है।`);
  },

  // ── Class 2 ────────────────────────────────────────────────────────────
  g2Add: () => {
    const a = ri(10, 59);
    const b = ri(10, 40);
    const s = a + b;
    return mcq(`${a} + ${b} = ?`, `${a} + ${b} = ?`, s, [s + 10, s - 10, s + 1], `Add tens, then ones: ${a} + ${b} = ${s}.`, `पहले दहाई, फिर इकाई जोड़ो: ${a} + ${b} = ${s}।`);
  },
  g2Sub: () => {
    const a = ri(30, 99);
    const b = ri(10, a - 5);
    const d = a - b;
    return mcq(`${a} - ${b} = ?`, `${a} - ${b} = ?`, d, [d + 10, d + 1, d - 1], `${a} - ${b} = ${d}.`, `${a} - ${b} = ${d}।`);
  },
  g2Place: () => {
    const n = ri(10, 99);
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    if (coin()) {
      return mcq(`Which digit is in the tens place of ${n}?`, `${n} में दहाई के स्थान पर कौन सा अंक है?`, tens, [ones, (tens + 1) % 10, (tens + 9) % 10], `${n} = ${tens} tens and ${ones} ones.`, `${n} = ${tens} दहाई और ${ones} इकाई।`);
    }
    return mcq(`Which digit is in the ones place of ${n}?`, `${n} में इकाई के स्थान पर कौन सा अंक है?`, ones, [tens, (ones + 1) % 10, (ones + 9) % 10], `${n} = ${tens} tens and ${ones} ones.`, `${n} = ${tens} दहाई और ${ones} इकाई।`);
  },
  g2Groups: () => {
    const a = ri(2, 5);
    const b = ri(2, 5);
    const p = a * b;
    return mcq(`${a} groups of ${b} make how many?`, `${b}-${b} के ${a} समूह में कुल कितने?`, p, [a + b, p + b, p - 1], `${a} × ${b} = ${p}.`, `${a} × ${b} = ${p}।`);
  },
  g2Money: () => {
    const coins = [1, 2, 5, 10];
    const [c1, c2, c3] = [pick(coins), pick(coins), pick(coins)];
    const s = c1 + c2 + c3;
    return mcq(`How many rupees in total? ₹${c1} + ₹${c2} + ₹${c3}`, `कुल कितने रुपये? ₹${c1} + ₹${c2} + ₹${c3}`, s, [s + 1, s - 1, s + 5], `${c1} + ${c2} + ${c3} = ${s}.`, `${c1} + ${c2} + ${c3} = ${s}।`);
  },

  // ── Class 3 ────────────────────────────────────────────────────────────
  g3Tables: () => {
    const a = ri(2, 10);
    const b = ri(2, 10);
    const p = a * b;
    return mcq(`${a} × ${b} = ?`, `${a} × ${b} = ?`, p, [p + a, p - b, (a + 1) * (b + 1)], `${a} × ${b} = ${p}.`, `${a} × ${b} = ${p}।`);
  },
  g3Div: () => {
    const b = ri(2, 9);
    const q = ri(2, 10);
    const a = b * q;
    return mcq(`${a} ÷ ${b} = ?`, `${a} ÷ ${b} = ?`, q, [q + 1, q - 1, b], `${b} × ${q} = ${a}, so ${a} ÷ ${b} = ${q}.`, `${b} × ${q} = ${a}, इसलिए ${a} ÷ ${b} = ${q}।`);
  },
  g3Add3: () => {
    const a = ri(100, 499);
    const b = ri(100, 499);
    const s = a + b;
    return mcq(`${a} + ${b} = ?`, `${a} + ${b} = ?`, s, [s + 100, s - 10, s + 1], `${a} + ${b} = ${s}.`, `${a} + ${b} = ${s}।`);
  },
  g3Part: () => {
    if (coin()) {
      const n = 2 * ri(2, 25);
      const ans = n / 2;
      return mcq(`What is half of ${n}?`, `${n} का आधा कितना है?`, ans, [n, ans + 1, ans - 1], `Half means divide by 2: ${n} ÷ 2 = ${ans}.`, `आधा यानी 2 से भाग: ${n} ÷ 2 = ${ans}।`);
    }
    const n = 4 * ri(1, 10);
    const ans = n / 4;
    return mcq(`What is one-quarter (¼) of ${n}?`, `${n} का एक-चौथाई (¼) कितना है?`, ans, [n / 2, ans + 1, ans * 3], `A quarter means divide by 4: ${n} ÷ 4 = ${ans}.`, `चौथाई यानी 4 से भाग: ${n} ÷ 4 = ${ans}।`);
  },
  g3Time: () => {
    const h = ri(1, 5);
    return mcq(`How many minutes are there in ${h} hour${h > 1 ? "s" : ""}?`, `${h} घंटे में कितने मिनट होते हैं?`, 60 * h, [100 * h, 30 * h, 60 * h + 10], `1 hour = 60 minutes, so ${h} × 60 = ${60 * h}.`, `1 घंटा = 60 मिनट, इसलिए ${h} × 60 = ${60 * h}।`);
  },

  // ── Class 4 ────────────────────────────────────────────────────────────
  g4Mult: () => {
    const a = ri(12, 49);
    const b = ri(2, 9);
    const p = a * b;
    return mcq(`${a} × ${b} = ?`, `${a} × ${b} = ?`, p, [p + a, p - b, p + 10], `${a} × ${b} = ${p}.`, `${a} × ${b} = ${p}।`);
  },
  g4Div: () => {
    const b = ri(2, 9);
    const q = ri(12, 99);
    const a = b * q;
    return mcq(`${a} ÷ ${b} = ?`, `${a} ÷ ${b} = ?`, q, [q + 1, q - 1, q + 10], `${b} × ${q} = ${a}, so the answer is ${q}.`, `${b} × ${q} = ${a}, इसलिए उत्तर ${q} है।`);
  },
  g4Perimeter: () => {
    const l = ri(3, 20);
    const w = ri(2, 15);
    const p = 2 * (l + w);
    return mcq(
      `A rectangle is ${l} cm long and ${w} cm wide. What is its perimeter (in cm)?`,
      `एक आयत ${l} सेमी लंबा और ${w} सेमी चौड़ा है। उसका परिमाप (सेमी में) कितना है?`,
      p,
      [l * w, l + w, p + 2],
      `Perimeter = 2 × (${l} + ${w}) = ${p} cm.`,
      `परिमाप = 2 × (${l} + ${w}) = ${p} सेमी।`,
    );
  },
  g4Equiv: () => {
    const [a, b] = pick([
      [1, 2],
      [1, 3],
      [2, 3],
      [3, 4],
      [1, 4],
      [2, 5],
      [3, 5],
    ]);
    const k = ri(2, 5);
    const num = a * k;
    const den = b * k;
    return mcq(`${a}/${b} = ?/${den}`, `${a}/${b} = ?/${den}`, num, [num + 1, a + k, den - num], `Multiply top and bottom by ${k}: ${a} × ${k} = ${num}.`, `ऊपर और नीचे दोनों को ${k} से गुणा करो: ${a} × ${k} = ${num}।`);
  },
  g4Units: () => {
    const x = ri(2, 9);
    const kind = pick(["m", "kg", "km"]);
    if (kind === "m") return mcq(`${x} m = ? cm`, `${x} मीटर = ? सेंटीमीटर`, 100 * x, [10 * x, 1000 * x, x + 100], `1 m = 100 cm, so ${x} m = ${100 * x} cm.`, `1 मीटर = 100 सेंटीमीटर।`);
    if (kind === "kg") return mcq(`${x} kg = ? g`, `${x} किलोग्राम = ? ग्राम`, 1000 * x, [100 * x, 10 * x, x + 1000], `1 kg = 1000 g, so ${x} kg = ${1000 * x} g.`, `1 किलोग्राम = 1000 ग्राम।`);
    return mcq(`${x} km = ? m`, `${x} किलोमीटर = ? मीटर`, 1000 * x, [100 * x, 10000 * x, x + 1000], `1 km = 1000 m, so ${x} km = ${1000 * x} m.`, `1 किलोमीटर = 1000 मीटर।`);
  },

  // ── Class 5 ────────────────────────────────────────────────────────────
  g5Decimal: () => {
    const at = ri(11, 99);
    const bt = ri(11, 99);
    const s = at + bt;
    const f = (t: number) => (t / 10).toFixed(1);
    return mcq(`${f(at)} + ${f(bt)} = ?`, `${f(at)} + ${f(bt)} = ?`, f(s), [f(s + 1), f(s - 1), f(s + 10)], `Line up the decimal points: ${f(at)} + ${f(bt)} = ${f(s)}.`, `दशमलव बिंदु एक सीध में रखो: ${f(at)} + ${f(bt)} = ${f(s)}।`);
  },
  g5Factor: () => {
    const n = pick([12, 18, 20, 24, 30, 36, 40, 42, 48]);
    const divisors: number[] = [];
    const others: number[] = [];
    for (let d = 2; d <= 20; d++) (n % d === 0 && d < n ? divisors : others).push(d);
    const f = pick(divisors);
    return mcq(`Which of these is a factor of ${n}?`, `इनमें से ${n} का गुणनखंड कौन सा है?`, f, shuffled(others).slice(0, 3), `${n} ÷ ${f} = ${n / f} with no remainder.`, `${n} ÷ ${f} = ${n / f}, शेष शून्य।`);
  },
  g5Area: () => {
    const l = ri(3, 20);
    const w = ri(2, 15);
    const a = l * w;
    return mcq(`Area of a rectangle ${l} cm × ${w} cm (in sq cm)?`, `${l} सेमी × ${w} सेमी आयत का क्षेत्रफल (वर्ग सेमी में)?`, a, [2 * (l + w), l + w, a + l], `Area = length × breadth = ${l} × ${w} = ${a} sq cm.`, `क्षेत्रफल = लंबाई × चौड़ाई = ${a} वर्ग सेमी।`);
  },
  g5Percent: () => {
    const p = pick([10, 25, 50]);
    const n = 20 * ri(1, 10);
    const ans = (n * p) / 100;
    return mcq(`What is ${p}% of ${n}?`, `${n} का ${p}% कितना है?`, ans, [n - ans, ans * 2, ans + 5], `${p}% of ${n} = ${n} × ${p} ÷ 100 = ${ans}.`, `${n} का ${p}% = ${n} × ${p} ÷ 100 = ${ans}।`);
  },
  g5PlaceValue: () => {
    const digits = shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
    const n = Number(digits.join(""));
    const pos = ri(0, 4);
    const d = digits[4 - pos];
    const pv = d * 10 ** pos;
    const place = ["ones", "tens", "hundreds", "thousands", "ten thousands"][pos];
    const placeHi = ["इकाई", "दहाई", "सैकड़ा", "हज़ार", "दस हज़ार"][pos];
    return mcq(`What is the place value of ${d} in ${n}?`, `${n} में ${d} का स्थानीय मान क्या है?`, pv, [d * 10 ** (pos + 1), pos > 0 ? d * 10 ** (pos - 1) : d * 1000, d], `${d} is in the ${place} place, so its value is ${pv}.`, `${d} ${placeHi} के स्थान पर है, इसलिए उसका मान ${pv} है।`);
  },

  // ── Class 6 ────────────────────────────────────────────────────────────
  g6Integers: () => {
    const a = ri(-20, 20);
    let b = ri(1, 20) * (coin() ? 1 : -1);
    if (a >= 0 && b > 0) b = -b;
    const s = a + b;
    return mcq(`${a} + ${par(b)} = ?`, `${a} + ${par(b)} = ?`, s, [a - b, -s, s + 1], `Adding a negative number is like subtracting: ${a} + ${par(b)} = ${s}.`, `ऋणात्मक संख्या जोड़ना घटाने जैसा है: ${a} + ${par(b)} = ${s}।`);
  },
  g6Hcf: () => {
    const g = ri(2, 12);
    const [m, k] = pick([
      [2, 3],
      [3, 4],
      [2, 5],
      [3, 5],
      [4, 5],
      [5, 6],
      [3, 7],
      [2, 7],
    ]);
    const a = g * m;
    const b = g * k;
    return mcq(`HCF of ${a} and ${b}?`, `${a} और ${b} का म.स. (HCF)?`, g, [g * m * k, g * 2, 1], `${a} = ${g} × ${m} and ${b} = ${g} × ${k}; ${m} and ${k} share no other factor, so HCF = ${g}.`, `${a} = ${g} × ${m} और ${b} = ${g} × ${k}; इसलिए म.स. = ${g}।`);
  },
  g6Lcm: () => {
    const a = ri(2, 12);
    let b = ri(2, 12);
    if (b === a) b = a + 1;
    const g = gcd(a, b);
    const l = (a * b) / g;
    return mcq(`LCM of ${a} and ${b}?`, `${a} और ${b} का ल.स. (LCM)?`, l, [a * b, g, l + a], `The smallest number divisible by both ${a} and ${b} is ${l}.`, `${a} और ${b} दोनों से विभाजित होने वाली सबसे छोटी संख्या ${l} है।`);
  },
  g6Ratio: () => {
    const [p, q] = pick([
      [2, 3],
      [3, 4],
      [1, 3],
      [2, 5],
      [3, 5],
      [1, 4],
    ]);
    const unit = ri(2, 20) * 10;
    const total = (p + q) * unit;
    const ans = q * unit;
    return mcq(`Divide ₹${total} in the ratio ${p}:${q}. What is the larger share (₹)?`, `₹${total} को ${p}:${q} के अनुपात में बाँटो। बड़ा भाग (₹) कितना है?`, ans, [p * unit, ans + unit, unit], `Total parts = ${p + q}; one part = ₹${unit}; larger share = ${q} × ${unit} = ₹${ans}.`, `कुल भाग = ${p + q}; एक भाग = ₹${unit}; बड़ा भाग = ${q} × ${unit} = ₹${ans}।`);
  },
  g6Eval: () => {
    const a = ri(2, 9);
    const b = ri(1, 15);
    const x = ri(1, 10);
    const v = a * x + b;
    return mcq(`Find the value of ${a}x + ${b} when x = ${x}.`, `x = ${x} हो तो ${a}x + ${b} का मान ज्ञात करो।`, v, [a + x + b, a * (x + b), a * x - b], `${a} × ${x} + ${b} = ${v}.`, `${a} × ${x} + ${b} = ${v}।`);
  },

  // ── Class 7 ────────────────────────────────────────────────────────────
  g7Equation: () => {
    const a = ri(2, 9);
    const x = ri(1, 15);
    const b = ri(1, 20);
    const c = a * x + b;
    return mcq(`Solve: ${a}x + ${b} = ${c}. x = ?`, `हल करो: ${a}x + ${b} = ${c}. x = ?`, x, [x + 1, x - 1, a * x], `${a}x = ${c} - ${b} = ${a * x}, so x = ${x}.`, `${a}x = ${c} - ${b} = ${a * x}, इसलिए x = ${x}।`);
  },
  g7FracMult: () => {
    const a = ri(1, 5);
    const b = ri(a + 1, 9);
    const c = ri(1, 5);
    const d = ri(c + 1, 9);
    const num = a * c;
    const den = b * d;
    const ans = frac(num, den);
    const same = (n: number, dd: number) => n * den === num * dd;
    const cands: [number, number][] = [
      [a + c, b + d],
      [a * d, b * c],
      [num + den, den],
      [num / gcd(num, den) + 1, den / gcd(num, den)],
      [num / gcd(num, den) + 2, den / gcd(num, den)],
    ];
    const wrong = cands.filter(([n, dd]) => !same(n, dd)).map(([n, dd]) => frac(n, dd));
    return mcq(`${a}/${b} × ${c}/${d} = ?`, `${a}/${b} × ${c}/${d} = ?`, ans, wrong, `Multiply tops and bottoms: ${num}/${den} = ${ans}.`, `अंश से अंश, हर से हर गुणा करो: ${num}/${den} = ${ans}।`);
  },
  g7Percent: () => {
    const p = pick([5, 10, 15, 20, 25, 30, 40, 60, 75]);
    const y = 20 * ri(1, 20);
    const ans = (y * p) / 100;
    return mcq(`${p}% of ${y} = ?`, `${y} का ${p}% = ?`, ans, [ans * 2, ans + 10, y - ans], `${y} × ${p} ÷ 100 = ${ans}.`, `${y} × ${p} ÷ 100 = ${ans}।`);
  },
  g7Profit: () => {
    const cp = 100 * ri(1, 20);
    const p = pick([10, 20, 25, 50]);
    const gain = (cp * p) / 100;
    const sp = cp + gain;
    return mcq(`Cost price ₹${cp}, profit ${p}%. Selling price (₹)?`, `क्रय मूल्य ₹${cp}, लाभ ${p}%। विक्रय मूल्य (₹)?`, sp, [cp + p, gain, cp - gain], `Profit = ${p}% of ${cp} = ₹${gain}; SP = ${cp} + ${gain} = ₹${sp}.`, `लाभ = ${cp} का ${p}% = ₹${gain}; विक्रय मूल्य = ₹${sp}।`);
  },
  g7Angle: () => {
    const a = ri(30, 80);
    const b = ri(30, 80);
    const c = 180 - a - b;
    return mcq(`Two angles of a triangle are ${a}° and ${b}°. What is the third angle (in degrees)?`, `त्रिभुज के दो कोण ${a}° और ${b}° हैं। तीसरा कोण (डिग्री में) कितना है?`, c, [360 - a - b, a + b, c + 10], `Angles of a triangle add up to 180°: 180 - ${a} - ${b} = ${c}°.`, `त्रिभुज के कोणों का योग 180° होता है: 180 - ${a} - ${b} = ${c}°।`);
  },

  // ── Class 8 ────────────────────────────────────────────────────────────
  g8LinEq: () => {
    const x = ri(-5, 10);
    const a = ri(3, 9);
    const c = ri(1, a - 1);
    const b = ri(-10, 10);
    const d = a * x + b - c * x;
    return mcq(`Solve: ${lin(a, b)} = ${lin(c, d)}. x = ?`, `हल करो: ${lin(a, b)} = ${lin(c, d)}. x = ?`, x, [x + 1, -x, x - 2], `${a - c === 1 ? "" : a - c}x = ${d - b}, so x = ${x}.`, `${a - c === 1 ? "" : a - c}x = ${d - b}, इसलिए x = ${x}।`);
  },
  g8Powers: () => {
    if (coin()) {
      const n = ri(4, 25);
      return mcq(`√${n * n} = ?`, `√${n * n} = ?`, n, [2 * n, n + 1, n - 1], `${n} × ${n} = ${n * n}.`, `${n} × ${n} = ${n * n}।`);
    }
    const n = ri(2, 10);
    return mcq(`${n}³ = ?`, `${n}³ = ?`, n ** 3, [3 * n, n * n, (n + 1) ** 3], `${n} × ${n} × ${n} = ${n ** 3}.`, `${n} × ${n} × ${n} = ${n ** 3}।`);
  },
  g8Exponents: () => {
    const base = pick([2, 3, 5, 10]);
    const m = ri(2, 6);
    const k = ri(2, 6);
    return mcq(`${base}^${m} × ${base}^${k} = ${base}^?`, `${base}^${m} × ${base}^${k} = ${base}^?`, m + k, [m * k, Math.abs(m - k), m + k + 1], `Same base: add the powers, ${m} + ${k} = ${m + k}.`, `आधार समान हो तो घातांक जोड़ो: ${m} + ${k} = ${m + k}।`);
  },
  g8Compound: () => {
    const p = 1000 * ri(1, 10);
    const ci = (p * 21) / 100;
    return mcq(`Compound interest on ₹${p} at 10% per year for 2 years (₹)?`, `₹${p} पर 10% वार्षिक दर से 2 वर्ष का चक्रवृद्धि ब्याज (₹)?`, ci, [(p * 20) / 100, p + ci, ci + 100], `Amount = ${p} × 1.1 × 1.1 = ₹${p + ci}; CI = ₹${ci}.`, `मिश्रधन = ${p} × 1.1 × 1.1 = ₹${p + ci}; चक्रवृद्धि ब्याज = ₹${ci}।`);
  },
  g8Polygon: () => {
    const n = ri(3, 10);
    const s = (n - 2) * 180;
    return mcq(`Sum of the interior angles of a polygon with ${n} sides (in degrees)?`, `${n} भुजाओं वाले बहुभुज के अंतः कोणों का योग (डिग्री में)?`, s, [n * 180, (n - 1) * 180, n > 3 ? (n - 3) * 180 : 90], `(n - 2) × 180 = ${n - 2} × 180 = ${s}°.`, `(n - 2) × 180 = ${n - 2} × 180 = ${s}°।`);
  },

  // ── Class 9 ────────────────────────────────────────────────────────────
  g9Poly: () => {
    const a = ri(1, 5);
    const b = ri(-6, 6);
    const c = ri(-9, 9);
    const x = ri(-3, 4);
    const v = a * x * x + b * x + c;
    return mcq(`p(x) = ${quad(a, b, c)}. Find p(${x}).`, `p(x) = ${quad(a, b, c)}। p(${x}) ज्ञात करो।`, v, [-v, v + a, a * x + b * x + c], `p(${x}) = ${a}(${x})² + ${par(b)}(${x}) + ${par(c)} = ${v}.`, `p(${x}) = ${a}(${x})² + ${par(b)}(${x}) + ${par(c)} = ${v}।`);
  },
  g9Quadrant: () => {
    const x = ri(1, 9) * (coin() ? 1 : -1);
    const y = ri(1, 9) * (coin() ? 1 : -1);
    const q = x > 0 && y > 0 ? "I" : x < 0 && y > 0 ? "II" : x < 0 ? "III" : "IV";
    const all = ["I", "II", "III", "IV"].map((r) => `Quadrant ${r}`);
    return mcq(
      `In which quadrant does the point (${x}, ${y}) lie?`,
      `बिंदु (${x}, ${y}) किस चतुर्थांश में है?`,
      `Quadrant ${q}`,
      all.filter((r) => r !== `Quadrant ${q}`),
      `x is ${x > 0 ? "positive" : "negative"} and y is ${y > 0 ? "positive" : "negative"}, so it is in Quadrant ${q}.`,
      `x ${x > 0 ? "धनात्मक" : "ऋणात्मक"} और y ${y > 0 ? "धनात्मक" : "ऋणात्मक"} है, इसलिए चतुर्थांश ${q}।`,
    );
  },
  g9Heron: () => {
    const k = ri(1, 6);
    const [a, b, c] = [3 * k, 4 * k, 5 * k];
    const area = 6 * k * k;
    return mcq(`Area of a triangle with sides ${a} cm, ${b} cm and ${c} cm (in sq cm)?`, `${a} सेमी, ${b} सेमी और ${c} सेमी भुजाओं वाले त्रिभुज का क्षेत्रफल (वर्ग सेमी में)?`, area, [12 * k * k, 12 * k, area + 6], `s = ${6 * k}; Area = √(s(s-a)(s-b)(s-c)) = ${area} sq cm.`, `s = ${6 * k}; क्षेत्रफल = √(s(s-a)(s-b)(s-c)) = ${area} वर्ग सेमी।`);
  },
  g9TwoVar: () => {
    const a = ri(1, 5);
    const b = ri(2, 5);
    const x = ri(0, 6);
    const y = ri(0, 6);
    const c = a * x + b * y;
    const eq = `${a === 1 ? "" : a}x + ${b}y = ${c}`;
    return mcq(`In ${eq}, if x = ${x}, find y.`, `${eq} में यदि x = ${x} हो, तो y ज्ञात करो।`, y, [y + 1, x, c - a * x], `${b}y = ${c} - ${a * x} = ${b * y}, so y = ${y}.`, `${b}y = ${c} - ${a * x} = ${b * y}, इसलिए y = ${y}।`);
  },
  g9Solids: () => {
    if (coin()) {
      const a = ri(2, 12);
      const tsa = 6 * a * a;
      return mcq(`Total surface area of a cube with edge ${a} cm (in sq cm)?`, `${a} सेमी किनारे वाले घन का संपूर्ण पृष्ठीय क्षेत्रफल (वर्ग सेमी में)?`, tsa, [a ** 3, 4 * a * a, 6 * a], `TSA = 6a² = 6 × ${a * a} = ${tsa}.`, `संपूर्ण पृष्ठीय क्षेत्रफल = 6a² = ${tsa}।`);
    }
    const [l, w, h] = [ri(2, 12), ri(2, 12), ri(2, 12)];
    const v = l * w * h;
    return mcq(`Volume of a cuboid ${l} cm × ${w} cm × ${h} cm (in cubic cm)?`, `${l} × ${w} × ${h} सेमी घनाभ का आयतन (घन सेमी में)?`, v, [2 * (l * w + w * h + h * l), l + w + h, v + l], `Volume = l × b × h = ${v}.`, `आयतन = l × b × h = ${v}।`);
  },
  g9Mean: () => {
    const nums = [ri(1, 30), ri(1, 30), ri(1, 30), ri(1, 30)];
    const s4 = nums.reduce((p, n) => p + n, 0);
    nums.push(((5 - (s4 % 5)) % 5) + 5 * ri(1, 5));
    const sum = nums.reduce((p, n) => p + n, 0);
    const mean = sum / 5;
    return mcq(`Mean of ${nums.join(", ")}?`, `${nums.join(", ")} का माध्य?`, mean, [sum, mean + 1, mean - 1], `Sum = ${sum}; mean = ${sum} ÷ 5 = ${mean}.`, `योग = ${sum}; माध्य = ${sum} ÷ 5 = ${mean}।`);
  },

  // ── Class 10 ───────────────────────────────────────────────────────────
  g10Quadratic: () => {
    const r1 = ri(-6, 6);
    let r2 = ri(-6, 6);
    if (r2 === r1) r2 = r1 + 1;
    const s = r1 + r2;
    const p = r1 * r2;
    let eq = "x²";
    if (s !== 0) eq += ` ${s > 0 ? "-" : "+"} ${Math.abs(s) === 1 ? "" : Math.abs(s)}x`;
    if (p !== 0) eq += ` ${p < 0 ? "-" : "+"} ${Math.abs(p)}`;
    eq += " = 0";
    const pair = (u: number, v: number) => {
      const [m, n] = [u, v].sort((x1, x2) => x1 - x2);
      return `${m}, ${n}`;
    };
    const ans = pair(r1, r2);
    const wrong = [pair(-r1, -r2), pair(r1, -r2), pair(r1 + 1, r2), pair(s, p), pair(r1, r2 - 2), pair(r1 - 1, r2 + 1), pair(r1 + 2, r2 + 2)].filter((w) => w !== ans);
    const factor = (r: number) => (r === 0 ? "x" : `(x ${r < 0 ? "+" : "-"} ${Math.abs(r)})`);
    return mcq(`Find the roots of ${eq}.`, `${eq} के मूल ज्ञात करो।`, ans, wrong, `It factors as ${factor(r1)}${factor(r2)} = 0, so x = ${r1} or ${r2}.`, `गुणनखंड ${factor(r1)}${factor(r2)} = 0, इसलिए x = ${r1} या ${r2}।`);
  },
  g10AP: () => {
    const a = ri(-10, 20);
    const d = ri(1, 9) * (coin() ? 1 : -1);
    const n = ri(5, 30);
    const an = a + (n - 1) * d;
    return mcq(`An AP has first term ${a} and common difference ${d}. Find term number ${n}.`, `समांतर श्रेढ़ी: पहला पद ${a}, सार्व अंतर ${d}। ${n}वाँ पद ज्ञात करो।`, an, [an + d, an - d, a * n], `aₙ = a + (n - 1)d = ${a} + ${n - 1} × ${par(d)} = ${an}.`, `aₙ = a + (n - 1)d = ${a} + ${n - 1} × ${par(d)} = ${an}।`);
  },
  g10Trig: () => {
    const table: [string, string][] = [
      ["sin 0°", "0"],
      ["sin 30°", "1/2"],
      ["sin 45°", "1/√2"],
      ["sin 60°", "√3/2"],
      ["sin 90°", "1"],
      ["cos 0°", "1"],
      ["cos 30°", "√3/2"],
      ["cos 45°", "1/√2"],
      ["cos 60°", "1/2"],
      ["cos 90°", "0"],
      ["tan 0°", "0"],
      ["tan 30°", "1/√3"],
      ["tan 45°", "1"],
      ["tan 60°", "√3"],
    ];
    const [fn, ans] = pick(table);
    return fromPool(`What is the value of ${fn}?`, `${fn} का मान क्या है?`, ans, ["0", "1/2", "1/√2", "√3/2", "1", "1/√3", "√3"], `Standard value: ${fn} = ${ans}.`, `मानक मान: ${fn} = ${ans}।`);
  },
  g10Probability: () => {
    const [en, hi, ans] = pick([
      ["an even number", "सम संख्या", "1/2"],
      ["a number greater than 4", "4 से बड़ी संख्या", "1/3"],
      ["a prime number", "अभाज्य संख्या", "1/2"],
      ["a multiple of 3", "3 का गुणज", "1/3"],
      ["the number 6", "संख्या 6", "1/6"],
      ["a number less than 7", "7 से छोटी संख्या", "1"],
      ["a number greater than 1", "1 से बड़ी संख्या", "5/6"],
      ["a number less than 5", "5 से छोटी संख्या", "2/3"],
    ]);
    return fromPool(`A fair die is thrown once. What is the probability of getting ${en}?`, `एक पासा एक बार फेंका गया। ${hi} आने की प्रायिकता क्या है?`, ans, ["1/6", "1/3", "1/2", "2/3", "5/6", "1"], `Favourable outcomes ÷ 6 total outcomes = ${ans}.`, `अनुकूल परिणाम ÷ कुल 6 परिणाम = ${ans}।`);
  },
  g10Distance: () => {
    const [p, q, h] = pick(TRIPLES);
    const x1 = ri(-5, 5);
    const y1 = ri(-5, 5);
    const x2 = x1 + p * (coin() ? 1 : -1);
    const y2 = y1 + q * (coin() ? 1 : -1);
    return mcq(`Distance between (${x1}, ${y1}) and (${x2}, ${y2})?`, `(${x1}, ${y1}) और (${x2}, ${y2}) के बीच की दूरी?`, h, [p + q, h + 1, h - 1], `√(${p}² + ${q}²) = √${h * h} = ${h}.`, `√(${p}² + ${q}²) = √${h * h} = ${h}।`);
  },

  // ── Class 11 ───────────────────────────────────────────────────────────
  g11Comb: () => {
    const n = ri(4, 10);
    const r = ri(2, Math.min(4, n - 2));
    const c = comb(n, r);
    return mcq(`C(${n}, ${r}) = ?`, `C(${n}, ${r}) = ?`, c, [c * fact(r), n * r, c + n], `C(n, r) = n! ÷ (r!(n - r)!) = ${c}.`, `C(n, r) = n! ÷ (r!(n - r)!) = ${c}।`);
  },
  g11Perm: () => {
    const n = ri(4, 9);
    const r = ri(2, 3);
    const p = fact(n) / fact(n - r);
    return mcq(`P(${n}, ${r}) = ?`, `P(${n}, ${r}) = ?`, p, [comb(n, r), n ** r, p + n], `P(n, r) = n! ÷ (n - r)! = ${p}.`, `P(n, r) = n! ÷ (n - r)! = ${p}।`);
  },
  g11GP: () => {
    const a = ri(1, 5);
    const r = pick([2, 3]);
    const n = ri(3, 7);
    const t = a * r ** (n - 1);
    return mcq(`A GP has first term ${a} and common ratio ${r}. Find term number ${n}.`, `गुणोत्तर श्रेढ़ी: पहला पद ${a}, सार्व अनुपात ${r}। ${n}वाँ पद ज्ञात करो।`, t, [a * r ** n, a * r ** (n - 2), a * n * r], `aₙ = a × r^(n-1) = ${a} × ${r}^${n - 1} = ${t}.`, `aₙ = a × r^(n-1) = ${t}।`);
  },
  g11Sets: () => {
    const nA = ri(10, 40);
    const nB = ri(10, 40);
    const nI = ri(1, Math.min(nA, nB) - 1);
    const u = nA + nB - nI;
    return mcq(`n(A) = ${nA}, n(B) = ${nB}, n(A ∩ B) = ${nI}. Find n(A ∪ B).`, `n(A) = ${nA}, n(B) = ${nB}, n(A ∩ B) = ${nI}। n(A ∪ B) ज्ञात करो।`, u, [nA + nB, nA + nB - 2 * nI, nI], `n(A ∪ B) = n(A) + n(B) - n(A ∩ B) = ${u}.`, `n(A ∪ B) = n(A) + n(B) - n(A ∩ B) = ${u}।`);
  },
  g11Modulus: () => {
    const [p, q, h] = pick(TRIPLES);
    const a = p * (coin() ? 1 : -1);
    const b = q * (coin() ? 1 : -1);
    const z = `${a} ${b < 0 ? "-" : "+"} ${Math.abs(b)}i`;
    return mcq(`|${z}| = ?`, `|${z}| = ?`, h, [p + q, h * h, h + 1], `|a + bi| = √(a² + b²) = √${h * h} = ${h}.`, `|a + bi| = √(a² + b²) = √${h * h} = ${h}।`);
  },
  g11Limit: () => {
    const a = ri(1, 4);
    const b = ri(-5, 5);
    const c = ri(-5, 5);
    const x = ri(-3, 3);
    const v = a * x * x + b * x + c;
    return mcq(`lim (x → ${x}) of ${quad(a, b, c)} = ?`, `lim (x → ${x}) ${quad(a, b, c)} = ?`, v, [v + 1, a * x + b + c, -v], `A polynomial is continuous, so substitute x = ${x}: ${v}.`, `बहुपद में सीधे x = ${x} रखो: ${v}।`);
  },

  // ── Class 12 ───────────────────────────────────────────────────────────
  g12Derivative: () => {
    const a = ri(1, 6);
    const n = ri(2, 4);
    const x = ri(1, 3);
    const v = a * n * x ** (n - 1);
    const f = `${a === 1 ? "" : a}x^${n}`;
    return mcq(`If f(x) = ${f}, find f′(${x}).`, `यदि f(x) = ${f}, तो f′(${x}) ज्ञात करो।`, v, [a * x ** n, a * n * x ** n, a * (n - 1) * x ** (n - 1)], `f′(x) = ${a * n}x^${n - 1}, so f′(${x}) = ${v}.`, `f′(x) = ${a * n}x^${n - 1}, इसलिए f′(${x}) = ${v}।`);
  },
  g12Det: () => {
    const [a, b, c, d] = [ri(-6, 9), ri(-6, 9), ri(-6, 9), ri(-6, 9)];
    const det = a * d - b * c;
    return mcq(`Find the determinant of [[${a}, ${b}], [${c}, ${d}]].`, `[[${a}, ${b}], [${c}, ${d}]] का सारणिक ज्ञात करो।`, det, [a * d + b * c, a * c - b * d, -det], `ad - bc = (${a})(${d}) - (${b})(${c}) = ${det}.`, `ad - bc = (${a})(${d}) - (${b})(${c}) = ${det}।`);
  },
  g12Integral: () => {
    const m = 2 * ri(1, 4);
    const k = ri(1, 6);
    const v = (m * k * k) / 2;
    return mcq(`∫ from 0 to ${k} of ${m}x dx = ?`, `0 से ${k} तक ∫ ${m}x dx = ?`, v, [m * k * k, m * k, v + m], `∫${m}x dx = ${m / 2}x²; at x = ${k} this is ${m / 2} × ${k * k} = ${v}.`, `∫${m}x dx = ${m / 2}x²; x = ${k} पर ${v}।`);
  },
  g12Dot: () => {
    const a = [ri(-5, 5), ri(-5, 5), ri(-5, 5)];
    const b = [ri(-5, 5), ri(-5, 5), ri(-5, 5)];
    const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    return mcq(`a = (${a.join(", ")}), b = (${b.join(", ")}). Find a · b.`, `a = (${a.join(", ")}), b = (${b.join(", ")})। a · b ज्ञात करो।`, dot, [a[0] * b[0] + a[1] * b[1], a.concat(b).reduce((p, n) => p + n, 0), -dot], `a₁b₁ + a₂b₂ + a₃b₃ = ${dot}.`, `a₁b₁ + a₂b₂ + a₃b₃ = ${dot}।`);
  },
  g12Conditional: () => {
    const [pab, pb, ans] = pick([
      ["0.2", "0.4", "1/2"],
      ["0.2", "0.5", "2/5"],
      ["0.2", "0.8", "1/4"],
      ["0.3", "0.6", "1/2"],
      ["0.3", "0.5", "3/5"],
      ["0.1", "0.4", "1/4"],
    ]);
    return fromPool(`P(A ∩ B) = ${pab} and P(B) = ${pb}. Find P(A | B).`, `P(A ∩ B) = ${pab} और P(B) = ${pb}। P(A | B) ज्ञात करो।`, ans, ["1/4", "2/5", "1/2", "3/5", "3/4", "1/5"], `P(A | B) = P(A ∩ B) ÷ P(B) = ${pab} ÷ ${pb} = ${ans}.`, `P(A | B) = P(A ∩ B) ÷ P(B) = ${ans}।`);
  },
};

/** [key, English title, Hindi title, generator id] per class. */
export const MATH_TOPICS: Record<number, [string, string, string, string][]> = {
  1: [
    ["counting", "Counting", "गिनती", "g1Count"],
    ["addition", "Addition up to 10", "10 तक जोड़", "g1Add"],
    ["subtraction", "Subtraction", "घटाना", "g1Sub"],
    ["comparing", "Bigger and smaller", "बड़ा और छोटा", "g1Biggest"],
    ["before-after", "Before and after", "पहले और बाद", "g1Next"],
  ],
  2: [
    ["addition", "Two-digit addition", "दो अंकों का जोड़", "g2Add"],
    ["subtraction", "Two-digit subtraction", "दो अंकों का घटाना", "g2Sub"],
    ["place-value", "Tens and ones", "दहाई और इकाई", "g2Place"],
    ["groups", "Equal groups", "बराबर समूह", "g2Groups"],
    ["money", "Money", "पैसे", "g2Money"],
  ],
  3: [
    ["tables", "Times tables", "पहाड़े", "g3Tables"],
    ["division", "Division", "भाग", "g3Div"],
    ["addition", "Three-digit addition", "तीन अंकों का जोड़", "g3Add3"],
    ["fractions", "Half and quarter", "आधा और चौथाई", "g3Part"],
    ["time", "Time", "समय", "g3Time"],
  ],
  4: [
    ["multiplication", "Multiplication", "गुणा", "g4Mult"],
    ["division", "Long division", "लंबा भाग", "g4Div"],
    ["perimeter", "Perimeter", "परिमाप", "g4Perimeter"],
    ["fractions", "Equivalent fractions", "तुल्य भिन्न", "g4Equiv"],
    ["measurement", "Measurement", "माप", "g4Units"],
  ],
  5: [
    ["decimals", "Decimals", "दशमलव", "g5Decimal"],
    ["factors", "Factors", "गुणनखंड", "g5Factor"],
    ["area", "Area", "क्षेत्रफल", "g5Area"],
    ["percent", "Percentage basics", "प्रतिशत", "g5Percent"],
    ["place-value", "Place value", "स्थानीय मान", "g5PlaceValue"],
  ],
  6: [
    ["integers", "Integers", "पूर्णांक", "g6Integers"],
    ["hcf", "HCF", "महत्तम समापवर्तक", "g6Hcf"],
    ["lcm", "LCM", "लघुत्तम समापवर्त्य", "g6Lcm"],
    ["ratio", "Ratio", "अनुपात", "g6Ratio"],
    ["algebra", "Algebra", "बीजगणित", "g6Eval"],
  ],
  7: [
    ["equations", "Simple equations", "सरल समीकरण", "g7Equation"],
    ["fractions", "Multiplying fractions", "भिन्नों का गुणा", "g7FracMult"],
    ["percent", "Percentage", "प्रतिशत", "g7Percent"],
    ["profit-loss", "Profit and loss", "लाभ और हानि", "g7Profit"],
    ["triangles", "Triangles", "त्रिभुज", "g7Angle"],
  ],
  8: [
    ["linear-equations", "Linear equations", "रैखिक समीकरण", "g8LinEq"],
    ["squares-cubes", "Squares and cubes", "वर्ग और घन", "g8Powers"],
    ["exponents", "Exponents", "घातांक", "g8Exponents"],
    ["compound-interest", "Compound interest", "चक्रवृद्धि ब्याज", "g8Compound"],
    ["polygons", "Polygons", "बहुभुज", "g8Polygon"],
  ],
  9: [
    ["polynomials", "Polynomials", "बहुपद", "g9Poly"],
    ["coordinates", "Coordinate geometry", "निर्देशांक ज्यामिति", "g9Quadrant"],
    ["herons-formula", "Heron's formula", "हीरोन का सूत्र", "g9Heron"],
    ["two-variables", "Linear equations in two variables", "दो चर वाले रैखिक समीकरण", "g9TwoVar"],
    ["surface-volume", "Surface area and volume", "पृष्ठीय क्षेत्रफल और आयतन", "g9Solids"],
    ["statistics", "Statistics: mean", "सांख्यिकी: माध्य", "g9Mean"],
  ],
  10: [
    ["quadratic", "Quadratic equations", "द्विघात समीकरण", "g10Quadratic"],
    ["ap", "Arithmetic progressions", "समांतर श्रेढ़ी", "g10AP"],
    ["trigonometry", "Trigonometry", "त्रिकोणमिति", "g10Trig"],
    ["probability", "Probability", "प्रायिकता", "g10Probability"],
    ["distance", "Distance formula", "दूरी सूत्र", "g10Distance"],
  ],
  11: [
    ["combinations", "Combinations", "संचय", "g11Comb"],
    ["permutations", "Permutations", "क्रमचय", "g11Perm"],
    ["gp", "Geometric progressions", "गुणोत्तर श्रेढ़ी", "g11GP"],
    ["sets", "Sets", "समुच्चय", "g11Sets"],
    ["complex", "Complex numbers", "सम्मिश्र संख्याएँ", "g11Modulus"],
    ["limits", "Limits", "सीमा", "g11Limit"],
  ],
  12: [
    ["derivatives", "Derivatives", "अवकलज", "g12Derivative"],
    ["determinants", "Determinants", "सारणिक", "g12Det"],
    ["integrals", "Definite integrals", "निश्चित समाकलन", "g12Integral"],
    ["vectors", "Vectors", "सदिश", "g12Dot"],
    ["conditional-probability", "Conditional probability", "सप्रतिबंध प्रायिकता", "g12Conditional"],
  ],
};
