import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { usePageArrival } from './usePageArrival';

beforeEach(() => vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true));
afterEach(() => vi.unstubAllGlobals());

test('it says where a page was reached from, and opening a contact later changes nothing', () => {
  let arrival: ReturnType<typeof usePageArrival<string>> | undefined;
  function Probe({ page, contactShown }: { page: string; contactShown: boolean }) {
    arrival = usePageArrival(page, contactShown);
    return null;
  }
  const root = createRoot(document.createElement('div'));
  const show = (page: string, contactShown: boolean) => act(() => root.render(<Probe page={page} contactShown={contactShown} />));

  show('contacts', true);
  expect(arrival).toEqual({ page: 'contacts', from: undefined, withContact: false });

  show('activity', false);
  show('contacts', true);
  expect(arrival).toEqual({ page: 'contacts', from: 'activity', withContact: true });

  show('contacts', false);
  expect(arrival?.withContact).toBe(true);

  show('settings', false);
  show('contacts', false);
  show('contacts', true);
  expect(arrival).toEqual({ page: 'contacts', from: 'settings', withContact: false });
  act(() => root.unmount());
});
