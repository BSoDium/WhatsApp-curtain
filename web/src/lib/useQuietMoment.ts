import { useEffect, useState } from 'react';

const QUIET_MS = 2500;
const ACTIVITY_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchmove'] as const;
const BUSY_SELECTOR = '[role="dialog"], [role="alertdialog"], [role="listbox"], [role="menu"], input:focus, textarea:focus';

/** True once nobody has touched the page for a moment, with no field in use and nothing open over it. Stays true until `enabled` is false. */
export function useQuietMoment(enabled: boolean): boolean {
  const [quiet, setQuiet] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setQuiet(false);
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    const check = () => {
      if (document.querySelector(BUSY_SELECTOR) || document.visibilityState === 'hidden') {
        wait();
        return;
      }
      stop();
      setQuiet(true);
    };
    function wait() {
      clearTimeout(timer);
      timer = setTimeout(check, QUIET_MS);
    }
    function stop() {
      clearTimeout(timer);
      for (const name of ACTIVITY_EVENTS) window.removeEventListener(name, wait, true);
    }
    for (const name of ACTIVITY_EVENTS) window.addEventListener(name, wait, { capture: true, passive: true });
    wait();
    return stop;
  }, [enabled]);

  return quiet;
}
