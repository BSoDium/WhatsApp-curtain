// In milliseconds. Long enough for a phone's motor to answer, short enough to read as a tick rather than a buzz.
const PULSES_MS = {
  // Something was chosen or opened.
  tap: 10,
  // Something was switched on or off.
  toggle: 18,
};

/**
 * A short tick under the finger. Does nothing where the browser can't vibrate:
 * Safari and Firefox lack the API, and a computer has no motor. Call it from a
 * click, since browsers ignore it before the first one on a page.
 */
export function haptic(kind: keyof typeof PULSES_MS): void {
  if (typeof navigator.vibrate !== 'function') return;
  navigator.vibrate(PULSES_MS[kind]);
}
