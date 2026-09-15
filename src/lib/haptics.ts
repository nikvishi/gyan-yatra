/** Thin wrapper over the Vibration API — silently no-ops where unsupported
 * (iOS Safari, desktop). Native app shells (Android/iOS via the Flutter
 * WebView) generally do forward this through to a real haptic tick. */
function vibrate(pattern: number | number[]) {
  if (typeof navigator === "undefined" || !navigator.vibrate) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* some browsers throw when called outside a user gesture — ignore */
  }
}

export const hapticTap = () => vibrate(8);
export const hapticSuccess = () => vibrate([12, 40, 18]);
export const hapticError = () => vibrate([25, 30, 25]);
export const hapticWin = () => vibrate([15, 30, 15, 30, 40]);
