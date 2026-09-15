/**
 * Reads quiz questions aloud with the browser's built-in Web Speech API —
 * no files, no network, works offline. Used so kids who can't read yet
 * still know what a question is asking.
 */

export function speechAvailable(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopSpeaking() {
  if (!speechAvailable()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* speech unavailable on this platform — ignore */
  }
}

export function speak(text: string, lang: "en" | "hi") {
  if (!speechAvailable()) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "hi" ? "hi-IN" : "en-IN";
    utterance.rate = 0.92;
    utterance.pitch = 1.05;
    const voices = window.speechSynthesis.getVoices();
    const prefix = lang === "hi" ? "hi" : "en";
    const match = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (match) utterance.voice = match;
    window.speechSynthesis.speak(utterance);
  } catch {
    /* speech unavailable on this platform — ignore */
  }
}

/** Builds one spoken line from a quiz question: the prompt, then each option. */
export function speakableQuestion(
  prompt: string,
  choices: string[],
  lang: "en" | "hi",
): string {
  const optionWord = lang === "hi" ? "विकल्प" : "Option";
  const options = choices.map((c, i) => `${optionWord} ${i + 1}: ${c}`).join(". ");
  return `${prompt}. ${options}`;
}
