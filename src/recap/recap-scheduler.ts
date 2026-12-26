import { createLogger } from '../cli/logger.ts';
import type { AlertNotice, SendResult } from '../alerts/ntfy.ts';
import { getBoolSetting, getRawValue, getSettingChangedAt, setRawValue } from '../store/settings.ts';
import { addDays, dateAt, DAYS_PER_WEEK, latestWeekday, timeOf } from './calendar.ts';
import { recapNotice } from './recap-notice.ts';
import { RECAP_DAY_KEY, RECAP_ENABLED_KEY, recapDay, recapTimeZone } from './recap-settings.ts';
import { getWeekRecap } from './week-recap.ts';

export const RECAP_HOUR = 9;
const LAST_WEEK_KEY = 'WEEKLY_RECAP_LAST_WEEK';
// A server that was off in the morning still sends it that day. Later, it would only be old news.
const LATEST_AFTER_MS = 24 * 60 * 60 * 1000;

const logger = createLogger('weekly-recap');

interface RecapSchedulerOptions {
  notify: (notice: AlertNotice) => Promise<SendResult>;
  now?: () => number;
}

/** The week to report now, or null. Turning recaps on, or moving them to a day whose hour has passed, waits for the next one. */
function dueWeek(now: number): string | null {
  if (!getBoolSetting(RECAP_ENABLED_KEY)) return null;
  const timeZone = recapTimeZone();
  const day = latestWeekday(recapDay(), dateAt(now, timeZone));
  const dueAt = timeOf(day, RECAP_HOUR, timeZone);
  if (now < dueAt || now - dueAt > LATEST_AFTER_MS) return null;
  if (Math.max(getSettingChangedAt(RECAP_ENABLED_KEY), getSettingChangedAt(RECAP_DAY_KEY)) > dueAt) return null;
  const week = addDays(day, -DAYS_PER_WEEK);
  return getRawValue(LAST_WEEK_KEY) === week ? null : week;
}

/**
 * Sends the weekly recap once its day and hour have come. `check` is meant to
 * be called on a fixed interval, and never throws. The week is only marked as
 * sent once a notification went out, so a failed one is tried again.
 */
export function createRecapScheduler({ notify, now = Date.now }: RecapSchedulerOptions): { check: () => Promise<void> } {
  let sending = false;

  async function sendDue(): Promise<void> {
    const at = now();
    const week = dueWeek(at);
    if (!week) return;
    const recap = getWeekRecap(week, { timeZone: recapTimeZone(), now: at });
    if (recap.checked === 0 && recap.unchecked === 0) {
      logger.info({ week }, 'nothing was received that week; no recap sent');
    } else {
      const result = await notify(recapNotice(recap));
      if (!result.ok) {
        logger.warn({ week, error: result.error }, 'could not send the weekly recap; retrying on the next check');
        return;
      }
      logger.info({ week, hidden: recap.hidden }, 'weekly recap sent');
    }
    setRawValue(LAST_WEEK_KEY, week);
  }

  return {
    async check() {
      if (sending) return;
      sending = true;
      try {
        await sendDue();
      } catch (err) {
        logger.error({ error: err instanceof Error ? err.message : String(err) }, 'the weekly recap failed');
      } finally {
        sending = false;
      }
    },
  };
}
