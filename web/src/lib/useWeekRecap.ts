import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from './api';
import { subscribeControlEvents } from './controlEvents';
import { errorMessage } from './errorMessage';
import { readableName } from './phoneNumber';
import type { WeekRecap } from './types';

const RECAP_TOPICS = new Set(['roster', 'audit-log']);

/** The recap of one week, or of the last full one. Keeps showing the week before it while another loads. */
export function useWeekRecap(week: string | null) {
  const [recap, setRecap] = useState<WeekRecap | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Only the answer to the latest request counts, whichever arrives last.
  const requestSeq = useRef(0);

  const refresh = useCallback(async function refresh() {
    const seq = ++requestSeq.current;
    const query = new URLSearchParams({ timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, ...(week && { week }) });
    try {
      const result = await apiFetch<WeekRecap>(`/api/recap?${query}`);
      if (seq !== requestSeq.current) return;
      setRecap({ ...result, contacts: result.contacts.map((contact) => ({ ...contact, name: readableName(contact.name) })) });
      setError(null);
    } catch (err: unknown) {
      if (seq === requestSeq.current) setError(errorMessage(err));
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [week]);

  useEffect(() => {
    setLoading(true);
    refresh();
  }, [refresh]);

  useEffect(
    () =>
      subscribeControlEvents({
        onTopic: (topic) => {
          if (RECAP_TOPICS.has(topic)) refresh();
        },
      }),
    [refresh],
  );

  return { recap, loading, error, refresh };
}
