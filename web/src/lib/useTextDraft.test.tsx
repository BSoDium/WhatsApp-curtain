import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { useTextDraft, type TextDraft } from './useTextDraft';

beforeEach(() => vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true));
afterEach(() => vi.unstubAllGlobals());

interface SavedTexts {
  rules: string;
  about: string;
}

function renderDrafts(initial: SavedTexts) {
  const drafts = {} as { rules: TextDraft; about: TextDraft };
  const save = async () => ({ ok: true, value: undefined }) as const;
  function Probe({ rules, about }: SavedTexts) {
    drafts.rules = useTextDraft(rules, save);
    drafts.about = useTextDraft(about, save);
    return null;
  }
  const root = createRoot(document.createElement('div'));
  const load = (saved: SavedTexts) => act(() => root.render(<Probe {...saved} />));
  load(initial);
  return { drafts, load };
}

test('two saved texts that load together both show', () => {
  const { drafts, load } = renderDrafts({ rules: '', about: '' });
  load({ rules: 'No insults', about: 'My former landlord' });
  expect(drafts.rules).toMatchObject({ text: 'No insults', dirty: false });
  expect(drafts.about).toMatchObject({ text: 'My former landlord', dirty: false });
});

test('a live update keeps a text that is being edited', () => {
  const { drafts, load } = renderDrafts({ rules: 'No insults', about: 'A neighbour' });
  act(() => drafts.about.edit('A former neighbour'));
  load({ rules: 'No threats', about: 'A colleague' });
  expect(drafts.rules).toMatchObject({ text: 'No threats', dirty: false });
  expect(drafts.about).toMatchObject({ text: 'A former neighbour', dirty: true });
});
