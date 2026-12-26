import type { PanelName } from './urlState';

const RECAP_PANEL: PanelName = 'recap';
const MESSAGE_TYPE = 'open-recap';

/** What the service worker tells an app that is already open when a recap notification is tapped. A reload would lose an unsaved draft. */
export function recapMessage(week: string): { type: string; week: string } {
  return { type: MESSAGE_TYPE, week };
}

/** The week such a message asks for, or null for any other message. */
export function recapWeekFrom(data: unknown): string | null {
  if (typeof data !== 'object' || data === null || !('type' in data) || data.type !== MESSAGE_TYPE) return null;
  return 'week' in data && typeof data.week === 'string' ? data.week : null;
}

/** Where the notification leads when the app has to be opened. */
export function recapPath(week: string): string {
  return `/?${new URLSearchParams({ openPanel: RECAP_PANEL, recapWeek: week })}`;
}
