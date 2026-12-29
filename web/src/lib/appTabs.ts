import { Activity, FileText, Settings, Users, type LucideIcon } from 'lucide-react';
import type { PanelName } from '@/lib/urlState';

export const CONTACTS_TAB = 'contacts';

export type AppTab = PanelName | typeof CONTACTS_TAB;

export const APP_TABS: { name: AppTab; label: string; icon: LucideIcon }[] = [
  { name: CONTACTS_TAB, label: 'Contacts', icon: Users },
  { name: 'activity', label: 'Activity', icon: Activity },
  { name: 'policy', label: 'Policy', icon: FileText },
  { name: 'settings', label: 'Settings', icon: Settings },
];

/** The tab a page belongs to. The recap is reached from Activity, whose tab then leads back to it. */
export function tabOf(openPanel: PanelName | null): AppTab {
  return openPanel === 'recap' ? 'activity' : (openPanel ?? CONTACTS_TAB);
}

export function panelOf(tab: AppTab): PanelName | null {
  return tab === CONTACTS_TAB ? null : tab;
}

/** Whether a click on the kit's tab bar was on the tab already chosen: the bar only reports a change, and keeps the click of a press to itself. */
export function isReselect(event: { target: EventTarget }): boolean {
  return (event.target as Element).closest('[role="tab"][aria-selected="true"]') !== null;
}
