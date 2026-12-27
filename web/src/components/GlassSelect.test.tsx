import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, expect, test } from 'vitest';

const OPTIONS = [
  { value: 'minutes', label: 'minutes' },
  { value: 'hours', label: 'hours' },
];
const SEVERAL_FRAMES_MS = 100;

let root: Root;
let GlassSelect: typeof import('./GlassSelect').GlassSelect;

beforeAll(async () => {
  // Read as the module loads, and missing from jsdom.
  window.matchMedia ??= (query: string) => Object.assign(new EventTarget(), { matches: false, media: query, onchange: null, addListener: () => {}, removeListener: () => {} }) as MediaQueryList;
  ({ GlassSelect } = await import('./GlassSelect'));
});

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  const container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  document.body.replaceChildren();
});

test('a closed select stays visible as it is added to the page, and loads no glass', async () => {
  await act(async () => root.render(<GlassSelect label="Unit" value="hours" options={OPTIONS} onValueChange={() => {}} />));
  await act(() => new Promise((resolve) => setTimeout(resolve, SEVERAL_FRAMES_MS)));

  const trigger = document.querySelector('[role="combobox"]');
  expect(trigger?.textContent).toContain('hours');
  expect([...document.querySelectorAll<HTMLElement>('[role="combobox"] > *')].map((part) => part.style.opacity)).not.toContain('0');
  expect(document.querySelector('[data-glass-host]')).toBeNull();
});
