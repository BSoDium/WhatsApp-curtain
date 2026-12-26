import type { ReactNode } from 'react';
import { Share, SquarePlus, type LucideIcon } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { BottomCard } from '@/components/BottomCard';
import { GlassActionPill } from '@/components/GlassActionPill';
import { InstallArt } from '@/components/InstallArt';
import type { InstallDevice } from '@/lib/installOffer';

const ON_A_PHONE = 'It opens full screen from your home screen, like your other apps.';
const DESCRIPTIONS: Record<InstallDevice, string> = {
  iphone: ON_A_PHONE,
  android: ON_A_PHONE,
  desktop: 'It gets a window of its own, like your other apps.',
};

interface InstallCardProps {
  open: boolean;
  device: InstallDevice;
  onInstall: () => void;
  onClose: () => void;
}

function Step({ icon: Icon, hint, children }: { icon: LucideIcon; hint: string; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3.5 px-4 py-3 not-first:border-t not-first:border-foreground/8">
      <Icon aria-hidden="true" className="size-6 shrink-0 stroke-[1.75]" />
      <div className="min-w-0">
        <p className="text-[0.9375rem] leading-5">{children}</p>
        <p className="text-[0.8125rem] leading-5 text-foreground/65">{hint}</p>
      </div>
    </li>
  );
}

/** Suggests installing the app. An iPhone doesn't let a page do that, so there it shows the two taps it takes. */
export function InstallCard({ open, device, onInstall, onClose }: InstallCardProps) {
  return (
    <BottomCard open={open} onClose={onClose}>
      <InstallArt />
      <div className="px-4 pb-5 text-center [@media(max-height:28rem)]:pt-3">
        <Dialog.Title className="text-[1.375rem] leading-7 font-semibold tracking-tight">Install Curtain</Dialog.Title>
        <Dialog.Description className="mt-1 text-[0.9375rem] leading-snug text-balance text-foreground/70">{DESCRIPTIONS[device]}</Dialog.Description>
      </div>
      {device === 'iphone' ? (
        <ol className="rounded-[1.5625rem] bg-foreground/5">
          <Step icon={Share} hint="In newer versions of Safari, tap ••• first.">
            Tap <strong className="font-semibold">Share</strong>
          </Step>
          <Step icon={SquarePlus} hint="Scroll down the list to find it.">
            Choose <strong className="font-semibold">Add to Home Screen</strong>
          </Step>
        </ol>
      ) : (
        <GlassActionPill className="h-[3.125rem] w-full text-base" onClick={onInstall}>
          Install
        </GlassActionPill>
      )}
    </BottomCard>
  );
}
