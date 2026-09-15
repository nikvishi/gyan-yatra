/** Age bands that gate every activity, mission, and puzzle. */
export type AgeGroup = "little" | "seeker" | "scholar" | "youth";

/** UI + content language. Persisted in the store; see src/lib/i18n.ts. */
export type Language = "en" | "hi";

export type ActivityKind = "game" | "story" | "puzzle" | "mission";

/** How the play screen renders this activity. */
export type Engine =
  | "quiz"
  | "memory"
  | "story"
  | "bazaar"
  | "sequence"
  | "timeline"
  | "race"
  | "market"
  | "cook"
  | "maze"
  | "village"
  | "raag"
  | "swipe";

export type QuizQuestion = {
  prompt: string;
  hint?: string;
  choices: string[];
  correctIndex: number;
  explain: string;
  /** Hindi versions — optional, shown when the language toggle is set to hi. */
  promptHi?: string;
  choicesHi?: string[];
  explainHi?: string;
  /** Shown above the prompt for picture-identification questions. */
  image?: string;
};

export type MemoryPair = {
  id: string;
  label: string;
};

export type StoryPage = {
  kicker?: string;
  body: string;
  kickerHi?: string;
  bodyHi?: string;
};

export type BazaarLevel = {
  brief: string;
  items: { name: string; price: number }[];
  discountPct?: number;
};

export type SequenceQuestion = {
  prompt: string;
  items: string[];
  choices: string[];
  correctIndex: number;
  explain: string;
};

export type TimelineEvent = {
  id: string;
  label: string;
  year: string;
};

export type MissionStep = {
  activityId: string;
  label: string;
};

export type SwipeCard = {
  prompt: string;
  promptHi?: string;
  isTrue: boolean;
  explain?: string;
  explainHi?: string;
};

export type RaceTrack =
  | "grove"
  | "pinkcity"
  | "himalaya"
  | "citycircuit"
  | "meadow"
  | "riverside"
  | "desertstorm"
  | "monsoonhighway";

export type Activity = {
  id: string;
  title: string;
  subtitle: string;
  titleHi?: string;
  subtitleHi?: string;
  kind: ActivityKind;
  engine: Engine;
  age: AgeGroup;
  minutes: number;
  xp: number;
  /** Stars required before this trail opens. 0 / omitted = open from the start. */
  unlockStars?: number;
  quiz?: QuizQuestion[];
  memory?: { pairs: MemoryPair[] };
  story?: {
    title: string;
    titleHi?: string;
    origin: string;
    moral: string;
    moralHi?: string;
    /** Reuses an existing companion-avatar illustration as the story's hero
     * image (see AVATARS in avatars.ts) — no new art assets were generated. */
    image?: string;
    pages: StoryPage[];
    quiz: QuizQuestion[];
  };
  bazaar?: BazaarLevel[];
  sequence?: SequenceQuestion[];
  timeline?: { intro: string; events: TimelineEvent[] };
  mission?: { steps: MissionStep[]; rewardBadge: string };
  race?: { track: RaceTrack; laps: number };
  swipe?: SwipeCard[];
};

export type BadgeDef = {
  id: string;
  title: string;
  description: string;
  ages: AgeGroup[];
};

export type AvatarDef = {
  id: string;
  name: string;
  meaning: string;
  src: string;
};

export type ActivityResult = {
  activityId: string;
  stars: number;
  score: number;
  maxScore: number;
  completedAt: string;
};

export type Profile = {
  name: string;
  ageGroup: AgeGroup | null;
  avatarId: string;
  onboarded: boolean;
  language: Language;
  /** School class 1–12; drives the Study tab. null until chosen. */
  grade: number | null;
  /** Tester switch: opens every trail regardless of stars. */
  unlockAll: boolean;
  /** Shop item ids currently equipped. */
  carColor: string;
  avatarFrame: string;
};

/** A question the child got wrong, scheduled for spaced review. */
export type MistakeEntry = {
  activityId: string;
  question: QuizQuestion;
  /** Leitner box: 0 = review tomorrow, grows with each correct review. */
  box: number;
  due: string;
};

export type Progress = {
  xp: number;
  stars: number;
  coins: number;
  streak: number;
  lastPlayDate: string | null;
  completed: Record<string, ActivityResult>;
  badges: string[];
  missionSteps: Record<string, string[]>;
  dailyDate: string | null;
  dailyId: string | null;
  dailyDone: boolean;
  dailyStreak: number;
  /** Keyed by `${activityId}#${prompt}` so the same question is never queued twice. */
  mistakes: Record<string, MistakeEntry>;
  lastReviseDate: string | null;
  newToday: { date: string | null; count: number };
  streakFreezes: number;
  owned: string[];
  planBonusDate: string | null;
};

export const AGE_META: Record<
  AgeGroup,
  {
    label: string;
    labelHi: string;
    range: string;
    promise: string;
    promiseHi: string;
    art: string;
  }
> = {
  little: {
    label: "Little Explorers",
    labelHi: "छोटे खोजी",
    range: "5 – 8 years",
    promise: "Colours, animals, counting, and bedtime stories from India.",
    promiseHi: "रंग, जानवर, गिनती, और भारत की कहानियाँ।",
    art: "/art/age-little.jpg",
  },
  seeker: {
    label: "Curious Seekers",
    labelHi: "जिज्ञासु खोजी",
    range: "9 – 12 years",
    promise: "Maps, festivals, market maths, and heroes of Bharat.",
    promiseHi: "नक्शे, त्योहार, बाज़ार का गणित, और भारत के वीर।",
    art: "/art/age-seeker.jpg",
  },
  scholar: {
    label: "Young Scholars",
    labelHi: "युवा विद्वान",
    range: "13 – 15 years",
    promise: "Civics, science, timelines, and harder logic missions.",
    promiseHi: "नागरिकशास्त्र, विज्ञान, इतिहास, और कठिन तर्क अभियान।",
    art: "/art/age-scholar.jpg",
  },
  youth: {
    label: "Young Bharat",
    labelHi: "युवा भारत",
    range: "16 – 28 years",
    promise: "Current affairs, aptitude, civics deep-dives, and money skills.",
    promiseHi: "समसामयिकी, तर्कशक्ति, नागरिकशास्त्र, और वित्तीय ज्ञान।",
    // No dedicated illustration exists yet for this band — reusing the
    // Young Scholars artwork as a placeholder until real art is made.
    art: "/art/age-scholar.jpg",
  },
};
