import { Check } from 'lucide-react';
import { ToggleGroup } from 'radix-ui';
import { cn } from '@/lib/utils';

export interface ChoiceCard {
  id: string;
  title: string;
  description: string;
}

interface ChoiceCardsProps {
  label: string;
  // Empty for none.
  value: string;
  choices: ChoiceCard[];
  recommended?: string;
  onValueChange: (id: string) => void;
}

/** A few choices that each need a sentence, one of which can be marked as recommended. */
export function ChoiceCards({ label, value, choices, recommended, onValueChange }: ChoiceCardsProps) {
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      aria-label={label}
      // Pressing the current choice again would clear it.
      onValueChange={(id) => id !== '' && onValueChange(id)}
      className="-mx-2 mt-3 grid gap-2 sm:grid-cols-2"
    >
      {choices.map(({ id, title, description }) => (
        <ToggleGroup.Item
          key={id}
          value={id}
          className="group/choice flex cursor-pointer sm:last:odd:col-span-2 items-start gap-3 rounded-2xl border border-foreground/10 px-3.5 py-3 text-left outline-none select-none hover:bg-foreground/3 focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=on]:border-foreground/70 data-[state=on]:bg-background"
        >
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-2 font-medium leading-6">
              {title}
              {id === recommended && <span className="rounded-full bg-foreground/8 px-2 text-xs leading-5 font-medium text-foreground/80">Recommended</span>}
            </span>
            <span className="mt-0.5 block text-sm text-foreground/70">{description}</span>
          </span>
          <span
            aria-hidden="true"
            className={cn('mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-foreground/20', 'group-data-[state=on]/choice:border-foreground group-data-[state=on]/choice:bg-foreground group-data-[state=on]/choice:text-background')}
          >
            <Check className="hidden size-3 stroke-[3.4] group-data-[state=on]/choice:block" />
          </span>
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
