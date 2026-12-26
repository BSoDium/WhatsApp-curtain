import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type * as InstallOfferModule from '@/lib/installOffer';
import type * as InstallSuggestionModule from './InstallSuggestion';

const QUIET_MS = 2500;
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X)';
const ANDROID = 'Mozilla/5.0 (Linux; Android 16) Chrome/159.0';

let offers: typeof InstallOfferModule;
let suggestion: typeof InstallSuggestionModule;
let root: Root;
let inTab: boolean;
let watching: AbortController;

const card = () => document.querySelector('[role="dialog"]');
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const render = (calm: boolean) => act(() => root.render(<suggestion.InstallSuggestion calm={calm} />));

function visit(userAgent: string) {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
  offers.watchForInstallOffer();
}

function chromeOffers(prompt = vi.fn(async () => {})) {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt });
  act(() => void window.dispatchEvent(event));
  return { event, prompt };
}

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  inTab = true;
  vi.stubGlobal('matchMedia', (media: string) => ({ media, matches: media.includes('display-mode: browser') && inTab, addEventListener() {}, removeEventListener() {} }));
  watching = new AbortController();
  const listen = window.addEventListener.bind(window);
  vi.spyOn(window, 'addEventListener').mockImplementation((type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions) =>
    listen(type, listener, { ...(typeof options === 'object' ? options : { capture: options }), signal: watching.signal }),
  );
  localStorage.clear();
  vi.resetModules();
  offers = await import('@/lib/installOffer');
  suggestion = await import('./InstallSuggestion');
  vi.useFakeTimers();
  root = createRoot(document.body.appendChild(document.createElement('div')));
});

afterEach(() => {
  act(() => root.unmount());
  watching.abort();
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test("Chrome's offer waits for a quiet moment, and Install opens the browser's dialog", async () => {
  visit(ANDROID);
  render(true);
  const { event, prompt } = chromeOffers();
  expect(event.defaultPrevented).toBe(true);
  await wait(QUIET_MS - 500);
  act(() => void window.dispatchEvent(new Event('pointerdown')));
  await wait(QUIET_MS - 500);
  expect(card()).toBeNull();
  await wait(500);
  expect(card()?.textContent).toContain('Install Curtain');

  const install = [...document.querySelectorAll('button')].find((button) => button.textContent?.trim() === 'Install');
  act(() => install?.click());
  expect(prompt).toHaveBeenCalledOnce();
});

test('it does not come up while something else is on screen', async () => {
  visit(ANDROID);
  render(false);
  chromeOffers();
  await wait(QUIET_MS * 4);
  expect(card()).toBeNull();
  render(true);
  await wait(QUIET_MS);
  expect(card()).not.toBeNull();
});

test('an iPhone is shown the steps after half a minute', async () => {
  visit(IPHONE);
  render(true);
  await wait(29_000);
  expect(card()).toBeNull();
  await wait(1000 + QUIET_MS);
  expect(card()?.textContent).toContain('Add to Home Screen');
});

test('it is suggested only once', async () => {
  visit(ANDROID);
  render(true);
  chromeOffers();
  await wait(QUIET_MS);
  expect(card()).not.toBeNull();
  // Chrome repeats its offer after a refusal.
  expect(chromeOffers().event.defaultPrevented).toBe(false);
});

test('the demo can suggest it again', async () => {
  offers.markInstallSuggestionSeen();
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(ANDROID);
  offers.watchForInstallOffer({ again: true });
  render(true);
  chromeOffers();
  await wait(QUIET_MS);
  expect(card()).not.toBeNull();
});

test('the installed app never suggests installing it', async () => {
  inTab = false;
  visit(ANDROID);
  render(true);
  expect(chromeOffers().event.defaultPrevented).toBe(false);
  await wait(QUIET_MS);
  expect(card()).toBeNull();
});
