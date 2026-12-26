import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';
import { GlassPill } from './GlassPill';
import { Button } from '@/components/ui/button';
import { weekLabel } from '@/lib/recapWords';
import type { WeekRecap } from '@/lib/types';

interface WeekStepperProps {
  // Null while the first week loads.
  recap: WeekRecap | null;
  onStep: (week: string) => void;
}

function StepButton({ label, icon: Icon, week, onStep }: { label: string; icon: LucideIcon; week: string | null | undefined; onStep: (week: string) => void }) {
  return (
    <Button type="button" variant="ghost" size="icon" className="relative rounded-full" aria-label={label} disabled={!week} onClick={() => week && onStep(week)}>
      <Icon className="size-5" strokeWidth={2.25} />
    </Button>
  );
}

/** As wide for every week, so that the arrows stay under the pointer. */
export function WeekStepper({ recap, onStep }: WeekStepperProps) {
  return (
    <GlassPill role="group" aria-label="Week" className="p-0.5">
      <StepButton label="Week before" icon={ChevronLeft} week={recap?.previousWeek} onStep={onStep} />
      <span aria-live="polite" className="relative min-w-32 px-1 text-center text-sm font-semibold tabular-nums">
        {recap && weekLabel(recap)}
      </span>
      <StepButton label="Week after" icon={ChevronRight} week={recap?.nextWeek} onStep={onStep} />
    </GlassPill>
  );
}
