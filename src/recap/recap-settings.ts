import { getRawSetting } from '../store/settings.ts';
import type { Weekday } from './calendar.ts';

export const RECAP_ENABLED_KEY = 'WEEKLY_RECAP';
export const RECAP_DAY_KEY = 'WEEKLY_RECAP_DAY';
export const RECAP_TIME_ZONE_KEY = 'WEEKLY_RECAP_TIME_ZONE';

/** The day a recap arrives, which is also the day its weeks start on. */
export function recapDay(): Weekday {
  return getRawSetting(RECAP_DAY_KEY) as Weekday;
}

/** Where the operator is. The container itself usually runs in UTC. */
export function recapTimeZone(): string {
  return getRawSetting(RECAP_TIME_ZONE_KEY) || Intl.DateTimeFormat().resolvedOptions().timeZone;
}
