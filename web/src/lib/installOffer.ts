import { useSyncExternalStore } from 'react';
import { isAppleMobile } from './pushStatus';

const SEEN_KEY = 'install-suggestion-seen';
const TAB_QUERY = '(display-mode: browser)';
// Chrome only makes its offer to someone who has used the page for this long. Safari makes none, so the same patience is applied here.
const APPLE_WAIT_MS = 30_000;

export type InstallDevice = 'iphone' | 'android' | 'desktop';

export interface InstallOffer {
  device: InstallDevice;
  // Opens the browser's own install dialog. Missing on an iPhone or iPad, where only the user can add an app.
  install?: () => Promise<unknown>;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<unknown>;
}

export function installDevice(userAgent: string, maxTouchPoints: number): InstallDevice {
  if (isAppleMobile(userAgent, maxTouchPoints)) return 'iphone';
  return userAgent.includes('Android') ? 'android' : 'desktop';
}

const listeners = new Set<() => void>();
let offer: InstallOffer | null = null;

export function setInstallOffer(next: InstallOffer | null): void {
  offer = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useInstallOffer(): InstallOffer | null {
  return useSyncExternalStore(subscribe, () => offer);
}

// Storage can be blocked. A suggestion that could come back on every visit is worse than none, so it then counts as seen.
function wasSeen(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return true;
  }
}

/** The app is suggested once per browser, whatever the answer: the browser's own menu can still install it. */
export function markInstallSuggestionSeen(): void {
  try {
    localStorage.setItem(SEEN_KEY, '1');
  } catch (error: unknown) {
    console.warn('Could not remember that the app was suggested', error);
  }
}

/** Finds out whether this browser can install the app. Call before rendering: Chrome announces it once, and maybe early. `again` suggests it even to someone who has seen the suggestion, without the wait. */
export function watchForInstallOffer({ again = false } = {}): void {
  if (!window.matchMedia(TAB_QUERY).matches || (!again && wasSeen())) return;
  const device = installDevice(navigator.userAgent, navigator.maxTouchPoints);
  if (device === 'iphone') {
    setTimeout(() => setInstallOffer({ device }), again ? 0 : APPLE_WAIT_MS);
    return;
  }
  window.addEventListener('beforeinstallprompt', (event) => {
    if (!again && wasSeen()) return;
    // Keeps Chrome on Android from showing its own bar as well.
    event.preventDefault();
    setInstallOffer({ device, install: () => (event as BeforeInstallPromptEvent).prompt() });
  });
  window.addEventListener('appinstalled', () => setInstallOffer(null));
}
