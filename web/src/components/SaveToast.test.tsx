import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { SaveFeedbackState, SaveFailure } from '@/lib/saveFeedback';
import { SaveToast } from './SaveToast';

vi.mock('@/lib/solidGlass', () => ({ useSolidGlass: () => true }));

const IDLE: SaveFeedbackState = { phase: 'idle', pending: 0, confirmation: null, failures: [] };
const FAILURE: SaveFailure = { key: 'a', message: "Couldn't save History limit", reason: 'Settings store is locked', retry: async () => {} };
const UPDATE = vi.fn();

let root: Root;

const show = (state: SaveFeedbackState, onUpdate?: () => void) => act(async () => root.render(<SaveToast state={state} onDismiss={() => {}} onUpdate={onUpdate} />));
const buttonNames = () => [...document.querySelectorAll('button')].map((button) => button.getAttribute('aria-label') ?? button.textContent);

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  root = createRoot(document.body.appendChild(document.createElement('div')));
});

afterEach(async () => {
  await act(async () => root.unmount());
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

test('offers an update while there is no save to report', async () => {
  await show(IDLE, UPDATE);
  expect(buttonNames()).toEqual(['Update']);
});

test('a failed save takes the place of the update, which comes back once it is dealt with', async () => {
  await show(IDLE, UPDATE);
  await show({ ...IDLE, failures: [FAILURE] }, UPDATE);
  await vi.waitFor(() => expect(buttonNames()).toEqual(['Retry', 'Dismiss']));
  await show(IDLE, UPDATE);
  await vi.waitFor(() => expect(buttonNames()).toEqual(['Update']));
});

test('a save under way takes the place of the update', async () => {
  await show(IDLE, UPDATE);
  await show({ ...IDLE, phase: 'saved' }, UPDATE);
  await vi.waitFor(() => expect(buttonNames()).toEqual([]));
});

test('names the change and offers to undo it', async () => {
  const undo = vi.fn(async () => {});
  await show({ ...IDLE, phase: 'saved', confirmation: { key: 'a', label: 'Shadow mode', outcome: 'Turned off', from: '1', undo } });
  expect(document.body.textContent).toContain('Shadow modeTurned off');
  expect(buttonNames()).toEqual(['Undo: Shadow mode']);
  await act(async () => document.querySelector('button')?.click());
  expect(undo).toHaveBeenCalledOnce();
});
