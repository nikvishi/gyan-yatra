export type Grade = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type SubjectId =
  | "math"
  | "english"
  | "hindi"
  | "evs"
  | "science"
  | "sst"
  | "physics"
  | "chemistry"
  | "biology";

/** [prompt, correct answer, wrong, wrong, wrong, optional explanation]. Choices are shuffled at play time. */
export type BankQ = [string, string, string, string, string, string?];

/** k = stable key (used in saved progress ids — never rename), t = title, th = Hindi title. */
export type BankTopic = { k: string; t: string; th?: string; q: BankQ[] };

export type BankGrade = { grade: Grade; subject: SubjectId; topics: BankTopic[] };
