const FALLBACK_DELAY_MS = 1000;

/** Runs something once the page has nothing else to do. */
export function whenIdle(task: () => void): void {
  // Safari has no requestIdleCallback.
  if ('requestIdleCallback' in window) window.requestIdleCallback(task);
  else setTimeout(task, FALLBACK_DELAY_MS);
}
