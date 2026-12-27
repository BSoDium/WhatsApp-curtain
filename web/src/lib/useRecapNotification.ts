import { useEffect } from 'react';
import { recapWeekFrom } from './recapMessage';
import { useStableCallback } from './useStableCallback';

/** Calls `onOpen` with the week of a recap notification tapped while the app is open. */
export function useRecapNotification(onOpen: (week: string) => void): void {
  const open = useStableCallback(onOpen);
  useEffect(() => {
    // Browsers leave it out on plain http.
    if (!('serviceWorker' in navigator)) return;
    const { serviceWorker } = navigator;
    function handleMessage({ data }: MessageEvent) {
      const week = recapWeekFrom(data);
      if (week) open(week);
    }
    serviceWorker.addEventListener('message', handleMessage);
    return () => serviceWorker.removeEventListener('message', handleMessage);
  }, [open]);
}
