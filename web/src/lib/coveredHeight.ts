/**
 * How much of the page the keyboard covers. Chrome measures the keyboard from the
 * top of the gesture bar, so on a page drawn behind that bar its height is missing.
 */
export function coveredHeight(keyboardHeight: number, safeBottom: number): number {
  return keyboardHeight > 0 ? keyboardHeight + safeBottom : 0;
}
