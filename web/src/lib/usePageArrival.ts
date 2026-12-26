import { useState } from 'react';

interface PageArrival<Page> {
  page: Page;
  // Undefined on the page the app was opened on.
  from: Page | undefined;
  // Whether a contact slid in along with the page.
  withContact: boolean;
}

/** How the current page was reached. Fixed on arrival, so opening or closing a contact later doesn't replay what plays on arriving. */
export function usePageArrival<Page>(page: Page, contactShown: boolean): PageArrival<Page> {
  const [arrival, setArrival] = useState<PageArrival<Page>>({ page, from: undefined, withContact: false });
  if (arrival.page !== page) setArrival({ page, from: arrival.page, withContact: contactShown });
  return arrival;
}
