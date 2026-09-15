import { useAppStore } from "./store";
import type { Language } from "./types";

/**
 * UI chrome strings only (nav, shared buttons, landing page, story reader
 * controls) — the highest-leverage surface since they're visible on every
 * screen. Content strings (quiz prompts, story pages, activity titles) carry
 * their own optional `*Hi` fields instead (see types.ts) so translated and
 * untranslated content can sit side by side without this file growing to
 * cover every one of the ~50 activities.
 */
const UI = {
  parentSignIn: { en: "Parent sign-in", hi: "अभिभावक साइन-इन" },
  navCamp: { en: "Camp", hi: "शिविर" },
  navExplore: { en: "Explore", hi: "खोजें" },
  navBadges: { en: "Badges", hi: "बैज" },
  navYou: { en: "You", hi: "आप" },
  howOldKicker: { en: "An educational adventure", hi: "एक शैक्षिक यात्रा" },
  howOldTitle: { en: "How old is our traveller?", hi: "हमारा यात्री कितने साल का है?" },
  howOldBody: {
    en: "Only stories, games, and missions that fit this age will appear. You can change it later.",
    hi: "केवल इस उम्र के लिए कहानियाँ, खेल, और अभियान दिखेंगे। आप इसे बाद में बदल सकते हैं।",
  },
  beginHere: { en: "Begin here", hi: "यहाँ से शुरू करें" },
  worksOffline: {
    en: "Works offline. Progress is saved on this device.",
    hi: "बिना इंटरनेट काम करता है। प्रगति इसी डिवाइस पर सेव होती है।",
  },
  backButton: { en: "Back", hi: "पीछे" },
  nextPage: { en: "Next page", hi: "अगला पृष्ठ" },
  whatDidYouLearn: { en: "What did you learn", hi: "आपने क्या सीखा" },
  aQuestionFromTale: { en: "A question from the tale", hi: "कहानी से एक सवाल" },
  language: { en: "Language", hi: "भाषा" },
  namasteTraveller: { en: "Namaste, traveller", hi: "नमस्ते, यात्री" },
  dailyChallenge: { en: "Daily challenge", hi: "दैनिक चुनौती" },
  done: { en: "Done", hi: "पूरा हुआ" },
  bonus: { en: "+bonus", hi: "+बोनस" },
  featuredRace: { en: "Featured race", hi: "विशेष दौड़" },
  startEngine: { en: "Start engine", hi: "इंजन शुरू करें" },
  openMission: { en: "Open mission", hi: "खुला अभियान" },
  readyToPlay: { en: "Ready to play", hi: "खेलने के लिए तैयार" },
  allTrails: { en: "All trails", hi: "सभी राहें" },
  starsLabel: { en: "stars", hi: "सितारे" },
  coinsLabel: { en: "coins", hi: "सिक्के" },
  dayStreakLabel: { en: "day streak", hi: "दिन की लगन" },
  levelLabel: { en: "Level", hi: "स्तर" },
  missionsLabel: { en: "Missions", hi: "अभियान" },
  gamesLabel: { en: "Games", hi: "खेल" },
  storiesLabel: { en: "Stories", hi: "कहानियाँ" },
  puzzlesLabel: { en: "Puzzles", hi: "पहेलियाँ" },
  yourJourney: { en: "Your journey", hi: "आपकी यात्रा" },
  badgesEarned: { en: "Badges earned", hi: "अर्जित बैज" },
  companion: { en: "Companion", hi: "साथी" },
  chooseCompanion: { en: "Choose your companion", hi: "अपना साथी चुनें" },
  yourTrail: { en: "Your trail", hi: "आपकी राह" },
  trailStaysOnDevice: {
    en: "Stars, coins, and badges stay on this device.",
    hi: "सितारे, सिक्के, और बैज इसी डिवाइस पर रहते हैं।",
  },
  levelPath: { en: "path", hi: "पथ" },
  trailsFinished: { en: "trails finished", hi: "राहें पूरी हुईं" },
  stillLocked: { en: "still locked", hi: "अभी लॉक" },
  dailyDone: { en: "daily done", hi: "दैनिक पूरा" },
  badges: { en: "Badges", hi: "बैज" },
  recentPlay: { en: "Recent play", hi: "हाल में खेला" },
  playToFillTrail: {
    en: "Play a game or story to fill this trail.",
    hi: "इस राह को भरने के लिए एक खेल या कहानी खेलें।",
  },
  level: { en: "Level", hi: "स्तर" },
  stars: { en: "Stars", hi: "सितारे" },
  coins: { en: "Coins", hi: "सिक्के" },
  streak: { en: "Streak", hi: "लगन" },
  chooseACompanion: { en: "Choose a companion", hi: "एक साथी चुनें" },
  whoWalksWithYou: { en: "Who walks with you?", hi: "आपके साथ कौन चलेगा?" },
  mascotAndName: {
    en: "A mascot for the road, and a name the camp will call you.",
    hi: "यात्रा के लिए एक शुभंकर, और एक नाम जिससे शिविर आपको बुलाएगा।",
  },
  yourName: { en: "Your name", hi: "आपका नाम" },
  openTheCamp: { en: "Open the camp", hi: "शिविर खोलें" },
  youTitle: { en: "You", hi: "आप" },
  nameCompanionAge: {
    en: "Name, companion, and age band. Saved offline.",
    hi: "नाम, साथी, और उम्र समूह। ऑफलाइन सेव।",
  },
  nameLabel: { en: "Name", hi: "नाम" },
  ageBand: { en: "Age band", hi: "उम्र समूह" },
  ageBandBody: {
    en: "Changing age shows a new set of trails. Stars already earned stay with you.",
    hi: "उम्र बदलने से राहों का एक नया समूह दिखता है। कमाए गए सितारे आपके साथ रहते हैं।",
  },
  parentAccount: { en: "Parent account", hi: "अभिभावक खाता" },
  parentAccountBody: {
    en: "Sign-in is optional. The yatra itself never needs the internet.",
    hi: "साइन-इन वैकल्पिक है। यात्रा को खुद कभी इंटरनेट की ज़रूरत नहीं है।",
  },
  signedInAs: { en: "Signed in as", hi: "इस रूप में साइन इन:" },
  resetJourney: { en: "Reset this device's journey", hi: "इस डिवाइस की यात्रा रीसेट करें" },
  resetJourneyConfirm: {
    en: "Start a brand-new yatra? Local stars and badges will be cleared.",
    hi: "एक बिल्कुल नई यात्रा शुरू करें? स्थानीय सितारे और बैज मिट जाएँगे।",
  },
  todaysYatra: { en: "Today's yatra", hi: "आज की यात्रा" },
  planDaily: { en: "Play today's challenge", hi: "आज की चुनौती खेलें" },
  planRevise: { en: "Fix yesterday's mistakes", hi: "पिछली गलतियाँ सुधारें" },
  planReviseNone: { en: "No mistakes due — nice!", hi: "कोई गलती बाकी नहीं — बढ़िया!" },
  planNew: { en: "Try something new", hi: "कुछ नया आज़माएँ" },
  planClaim: { en: "Claim bonus", hi: "बोनस लें" },
  planClaimed: { en: "Bonus collected", hi: "बोनस मिल गया" },
  planAllDone: { en: "All three done!", hi: "तीनों पूरे!" },
  reviseTitle: { en: "Mistake revision", hi: "गलतियों का दोहराव" },
  reviseBody: {
    en: "Questions you missed come back after 1, 3, 7 and 14 days until they stick.",
    hi: "जो सवाल गलत हुए, वे 1, 3, 7 और 14 दिन बाद फिर आते हैं जब तक याद न हो जाएँ।",
  },
  reviseStart: { en: "Start revision", hi: "दोहराव शुरू करें" },
  reviseEmpty: {
    en: "Nothing to revise today. Play a quiz — any mistakes will show up here tomorrow.",
    hi: "आज दोहराने को कुछ नहीं। कोई क्विज़ खेलें — गलतियाँ कल यहाँ दिखेंगी।",
  },
  reviseDone: { en: "Revision done", hi: "दोहराव पूरा" },
  reviseCount: { en: "due today", hi: "आज बाकी" },
  backToCamp: { en: "Back to camp", hi: "शिविर पर लौटें" },
  shopTitle: { en: "Coin shop", hi: "सिक्का दुकान" },
  shopBody: {
    en: "Spend the coins you earn on racers, frames, and streak freezes.",
    hi: "कमाए सिक्कों से रेसर, फ्रेम और लगन रक्षक खरीदें।",
  },
  shopBuy: { en: "Buy", hi: "खरीदें" },
  shopEquip: { en: "Use", hi: "लगाएँ" },
  shopEquipped: { en: "In use", hi: "लगा है" },
  shopRacers: { en: "Racers", hi: "रेसर" },
  shopFrames: { en: "Avatar frames", hi: "अवतार फ्रेम" },
  shopPowerups: { en: "Power-ups", hi: "पावर-अप" },
  freezeBody: {
    en: "Keeps your streak alive if you miss a day.",
    hi: "एक दिन छूट जाए तो भी लगन बनी रहे।",
  },
  freezeOwned: { en: "owned", hi: "पास में" },
  notEnoughCoins: { en: "Need more coins", hi: "और सिक्के चाहिए" },
  navStudy: { en: "Study", hi: "पढ़ाई" },
  studyTitle: { en: "Study", hi: "पढ़ाई" },
  chooseClass: { en: "Which class are you in?", hi: "तुम किस कक्षा में हो?" },
  chooseClassBody: {
    en: "Practice is organised by class and subject. You can change it any time.",
    hi: "अभ्यास कक्षा और विषय के अनुसार है। इसे कभी भी बदल सकते हो।",
  },
  classLabel: { en: "Class", hi: "कक्षा" },
  changeClass: { en: "Change class", hi: "कक्षा बदलें" },
  topicsLabel: { en: "topics", hi: "विषय-वस्तु" },
  practice: { en: "Practise", hi: "अभ्यास करें" },
  practiceAgain: { en: "Practise again", hi: "फिर से अभ्यास" },
  endlessQuestions: { en: "New questions every time", hi: "हर बार नए सवाल" },
  studyCardBody: {
    en: "Class-wise practice in every core subject",
    hi: "हर मुख्य विषय में कक्षा के अनुसार अभ्यास",
  },
  contentNote: {
    en: "Topic practice built around the school syllabus. Question banks keep growing.",
    hi: "स्कूल पाठ्यक्रम पर आधारित अभ्यास। प्रश्न-बैंक लगातार बढ़ रहा है।",
  },
  testerMode: { en: "Tester mode", hi: "टेस्टर मोड" },
  testerModeBody: {
    en: "Opens every trail without stars. Turn off before giving the app to a child.",
    hi: "बिना सितारों के हर राह खोलता है। बच्चे को देने से पहले बंद करें।",
  },
  navParent: { en: "Report", hi: "रिपोर्ट" },
  parentReportTitle: { en: "Weekly Report", hi: "साप्ताहिक रिपोर्ट" },
  parentReportBody: {
    en: "A summary of the last 7 days, ready to share.",
    hi: "पिछले 7 दिनों का सारांश, शेयर करने के लिए तैयार।",
  },
  reportActivities: { en: "trails finished this week", hi: "इस हफ़्ते पूरी हुई राहें" },
  reportStars: { en: "stars earned this week", hi: "इस हफ़्ते कमाए सितारे" },
  reportBadges: { en: "total badges", hi: "कुल बैज" },
  reportStreak: { en: "day streak", hi: "दिन की लगन" },
  reportWeak: { en: "Needs practice", hi: "अभ्यास चाहिए" },
  reportWeakEmpty: { en: "Nothing pending — all caught up!", hi: "कुछ बाकी नहीं — सब पूरा!" },
  reportShare: { en: "Share report", hi: "रिपोर्ट शेयर करें" },
  reportCopied: { en: "Copied! Paste it into WhatsApp.", hi: "कॉपी हो गया! WhatsApp में पेस्ट करो।" },
  reportNoActivity: {
    en: "No trails finished this week yet.",
    hi: "इस हफ़्ते अभी तक कोई राह पूरी नहीं हुई।",
  },
  certTitle: { en: "Certificate", hi: "प्रमाणपत्र" },
  certEarned: { en: "has completed Level", hi: "ने स्तर पूरा किया"  },
  certOn: { en: "on", hi: "तारीख" },
  certDownload: { en: "Save certificate", hi: "प्रमाणपत्र सेव करें" },
  certShare: { en: "Share certificate", hi: "प्रमाणपत्र शेयर करें" },
  classroomTitle: { en: "Classroom Code", hi: "कक्षा कोड" },
  classroomBody: {
    en: "Share this code with your class. Everyone who enters it today gets the same daily challenge — a simple way to play together without the internet.",
    hi: "यह कोड अपनी कक्षा के साथ साझा करें। जो भी आज यह कोड डालेगा, उसे वही दैनिक चुनौती मिलेगी — बिना इंटरनेट के साथ खेलने का आसान तरीका।",
  },
  classroomToday: { en: "Today's code", hi: "आज का कोड" },
  classroomFor: { en: "for", hi: "के लिए" },
} as const;

export type UiKey = keyof typeof UI;

export function useLanguage(): Language {
  return useAppStore((s) => s.profile.language);
}

/** `t("beginHere")` → the string for the current language, English by default. */
export function useT() {
  const lang = useLanguage();
  return (key: UiKey) => UI[key][lang];
}

/** Non-hook version for the rare case a translation is needed outside a component. */
export function translate(key: UiKey, lang: Language): string {
  return UI[key][lang];
}

/** Picks the Hindi field when present and the language is hi, else the English one. */
export function localize<T extends string | undefined>(
  lang: Language,
  en: T,
  hi: T | undefined,
): T {
  return lang === "hi" && hi ? hi : en;
}
