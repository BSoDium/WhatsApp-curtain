// Long enough for a phone's motor to answer, short enough to read as a tick rather than a buzz.
const TICK_MS = 10;

/**
 * A short tick under the finger. Does nothing where the browser can't vibrate:
 * Safari and Firefox lack the API, and a computer has no motor. Browsers also
 * ignore it before the first tap on a page.
 */
export function hapticTick(): void {
  if (typeof navigator.vibrate === 'function') navigator.vibrate(TICK_MS);
}
