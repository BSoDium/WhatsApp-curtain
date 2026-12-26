// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { GlassLookRow } from './GlassLookRow';

const handlers = { onChoose: vi.fn(), onTest: vi.fn() };
let root: Root;
let page: HTMLElement;

const choice = (title: string) => [...page.querySelectorAll('[role=radio]')].find((radio) => radio.textContent?.startsWith(title));
const show = (ui: React.ReactNode) => act(() => root.render(ui));

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  page = document.createElement('div');
  root = createRoot(page);
});

afterEach(() => {
  act(() => root.unmount());
  vi.unstubAllGlobals();
});

test('keeps the recommendation on the look the test chose when the other one is used', () => {
  show(<GlassLookRow look="glass" recommended="solid" reason="slow" testing={false} {...handlers} />);
  expect(choice('Liquid glass')?.getAttribute('aria-checked')).toBe('true');
  expect(choice('Liquid glass')?.textContent).not.toContain('Recommended');
  expect(choice('Solid')?.textContent).toContain('Recommended');
  expect(page.querySelector('[role=status]')?.textContent).toContain('may stutter');
});

test('recommends nothing before the device was tested', () => {
  show(<GlassLookRow look="glass" recommended="glass" reason="untested" testing {...handlers} />);
  expect(page.textContent).not.toContain('Recommended');
  expect(page.querySelector('[role=status]')?.textContent).toContain('Testing');
});
