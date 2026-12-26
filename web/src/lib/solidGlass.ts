import { useSyncExternalStore } from 'react';
import { drawsGlassFast } from '@/lib/glassBenchmark';
import { chooseGlass, type GlassChoice, type GlassLook } from '@/lib/glassChoice';
import { whenIdle } from '@/lib/whenIdle';

const REDUCED_TRANSPARENCY_QUERY = '(prefers-reduced-transparency: reduce)';
const SPEED_KEY = 'glass-speed';
const OVERRIDE_KEY = 'glass-look';
const FAST = 'fast';
const SLOW = 'slow';

interface GlassState extends GlassChoice {
  testing: boolean;
}

const reducedTransparency = window.matchMedia(REDUCED_TRANSPARENCY_QUERY);
const listeners = new Set<() => void>();
let fast = readSpeed();
let override = readOverride();
let testing = false;
let state = currentState();

reducedTransparency.addEventListener('change', update);

// Storage throws where the browser blocks it. Everything here then lasts until the page is reloaded.
function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function remember(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch (error: unknown) {
    console.warn('Could not remember the glass setting', error);
  }
}

function readSpeed(): boolean | null {
  const saved = read(SPEED_KEY);
  return saved === FAST ? true : saved === SLOW ? false : null;
}

function readOverride(): GlassLook | null {
  const saved = read(OVERRIDE_KEY);
  return saved === 'glass' || saved === 'solid' ? saved : null;
}

function currentState(): GlassState {
  return { ...chooseGlass({ override, fast, reducedTransparency: reducedTransparency.matches }), testing };
}

function update(): void {
  state = currentState();
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Whether glass controls should be drawn as opaque CSS. */
export function prefersSolidGlass(): boolean {
  return state.look === 'solid';
}

export function useSolidGlass(): boolean {
  return useSyncExternalStore(subscribe, prefersSolidGlass);
}

export function useGlassState(): GlassState {
  return useSyncExternalStore(subscribe, () => state);
}

/** Choosing what is recommended means following the recommendation, also after another test. */
export function chooseGlassLook(look: GlassLook): void {
  override = look === state.recommended ? null : look;
  remember(OVERRIDE_KEY, override);
  update();
}

/** Measures how fast this device draws glass and keeps the answer for its next visits. */
export async function testGlassSpeed(): Promise<void> {
  if (testing) return;
  testing = true;
  update();
  try {
    const result = await drawsGlassFast();
    if (result !== null) {
      fast = result;
      remember(SPEED_KEY, fast ? FAST : SLOW);
    }
  } finally {
    testing = false;
    update();
  }
}

/** Runs the test on this device's first visit. */
export function testNewDevice(): void {
  if (fast === null && state.reason === 'untested') whenIdle(() => void testGlassSpeed());
}
