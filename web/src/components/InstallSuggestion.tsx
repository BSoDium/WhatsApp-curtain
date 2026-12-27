import { useEffect, useState } from 'react';
import { InstallCard } from '@/components/InstallCard';
import { markInstallSuggestionSeen, useInstallOffer } from '@/lib/installOffer';
import { useQuietMoment } from '@/lib/useQuietMoment';

/** Brings the install card up by itself, once, at a moment when it interrupts nothing. `calm` says that the app has nothing more important on screen. */
export function InstallSuggestion({ calm }: { calm: boolean }) {
  const offer = useInstallOffer();
  const [answered, setAnswered] = useState(false);
  const open = useQuietMoment(offer !== null && calm && !answered);

  useEffect(() => {
    if (open) markInstallSuggestionSeen();
  }, [open]);

  function handleInstall() {
    setAnswered(true);
    offer?.install?.().catch((error: unknown) => console.warn('Could not open the install dialog', error));
  }

  if (!offer) return null;
  return <InstallCard open={open} device={offer.device} onInstall={handleInstall} onClose={() => setAnswered(true)} />;
}
