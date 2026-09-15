import {
  Atom,
  BookA,
  Calculator,
  Dna,
  FlaskConical,
  Landmark,
  Leaf,
  Microscope,
  ScrollText,
  type LucideIcon,
} from "lucide-react";
import type { AgeGroup, QuizQuestion } from "@/lib/types";
import type { BankGrade, Grade, SubjectId } from "./types";
import { GENERATORS, MATH_TOPICS } from "./math-gen";
import { PRIMARY } from "./bank-primary";
import { MIDDLE } from "./bank-middle";
import { SECONDARY } from "./bank-secondary";
import { SENIOR } from "./bank-senior";

export type { Grade, SubjectId } from "./types";

export const GRADES: Grade[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export type Topic = {
  id: string;
  title: string;
  titleHi?: string;
  generator?: () => QuizQuestion;
  bank?: QuizQuestion[];
};

export type Subject = { id: SubjectId; topics: Topic[] };

export const SUBJECT_META: Record<
  SubjectId,
  { title: string; titleHi: string; icon: LucideIcon; tone: "saffron" | "peacock" | "leaf" | "clay" | "marigold" }
> = {
  math: { title: "Maths", titleHi: "गणित", icon: Calculator, tone: "saffron" },
  english: { title: "English", titleHi: "अंग्रेज़ी", icon: BookA, tone: "peacock" },
  hindi: { title: "Hindi", titleHi: "हिंदी", icon: ScrollText, tone: "clay" },
  evs: { title: "EVS", titleHi: "पर्यावरण अध्ययन", icon: Leaf, tone: "leaf" },
  science: { title: "Science", titleHi: "विज्ञान", icon: Microscope, tone: "leaf" },
  sst: { title: "Social Science", titleHi: "सामाजिक विज्ञान", icon: Landmark, tone: "marigold" },
  physics: { title: "Physics", titleHi: "भौतिकी", icon: Atom, tone: "peacock" },
  chemistry: { title: "Chemistry", titleHi: "रसायन विज्ञान", icon: FlaskConical, tone: "clay" },
  biology: { title: "Biology", titleHi: "जीव विज्ञान", icon: Dna, tone: "leaf" },
};

const BANKS: BankGrade[] = [...PRIMARY, ...MIDDLE, ...SECONDARY, ...SENIOR];

function subjectOrder(grade: Grade): SubjectId[] {
  if (grade <= 5) return ["math", "english", "hindi", "evs"];
  if (grade <= 10) return ["math", "science", "sst", "english", "hindi"];
  return ["math", "physics", "chemistry", "biology", "english"];
}

/** Maps a school class to the app's age band so games and stories match. */
export function ageForGrade(grade: Grade): AgeGroup {
  if (grade <= 3) return "little";
  if (grade <= 7) return "seeker";
  if (grade <= 10) return "scholar";
  return "youth";
}

const cache = new Map<Grade, Subject[]>();

export function curriculumFor(grade: Grade): Subject[] {
  const hit = cache.get(grade);
  if (hit) return hit;
  const subjects = subjectOrder(grade).map((id): Subject => {
    if (id === "math") {
      return {
        id,
        topics: (MATH_TOPICS[grade] ?? []).map(([k, title, titleHi, gen]) => ({
          id: `g${grade}-math-${k}`,
          title,
          titleHi,
          generator: GENERATORS[gen],
        })),
      };
    }
    const bank = BANKS.find((b) => b.grade === grade && b.subject === id);
    return {
      id,
      topics: (bank?.topics ?? []).map((tp) => ({
        id: `g${grade}-${id}-${tp.k}`,
        title: tp.t,
        titleHi: tp.th,
        bank: tp.q.map(([prompt, correct, w1, w2, w3, explain]) => ({
          prompt,
          choices: [correct, w1, w2, w3],
          correctIndex: 0,
          explain: explain ?? `Correct answer: ${correct}`,
          explainHi: explain ?? `सही उत्तर: ${correct}`,
        })),
      })),
    };
  });
  cache.set(grade, subjects);
  return subjects;
}

export function findTopic(topicId: string): { grade: Grade; subject: SubjectId; topic: Topic } | undefined {
  const m = /^g(\d+)-/.exec(topicId);
  const grade = m ? (Number(m[1]) as Grade) : undefined;
  if (!grade || !GRADES.includes(grade)) return undefined;
  for (const s of curriculumFor(grade)) {
    const topic = s.topics.find((t) => t.id === topicId);
    if (topic) return { grade, subject: s.id, topic };
  }
  return undefined;
}

export function allTopicIds(): Set<string> {
  return new Set(GRADES.flatMap((g) => curriculumFor(g).flatMap((s) => s.topics.map((t) => t.id))));
}

export const PRACTICE_SIZE = 8;

/** A fresh round for one topic: generated maths questions, or the whole hand-written bank. */
export function buildPractice(topic: Topic): QuizQuestion[] {
  if (topic.generator) {
    const out: QuizQuestion[] = [];
    const prompts = new Set<string>();
    for (let tries = 0; out.length < PRACTICE_SIZE && tries < 60; tries++) {
      const q = topic.generator();
      if (prompts.has(q.prompt)) continue;
      prompts.add(q.prompt);
      out.push(q);
    }
    return out;
  }
  return topic.bank ?? [];
}
