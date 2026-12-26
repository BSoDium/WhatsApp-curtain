import { useSolidGlass } from '@/lib/solidGlass';
import { cn } from '@/lib/utils';

/**
 * Keeps the clock and icons of a phone's status bar readable over what scrolls
 * behind them. It takes its height from the top inset, so there is none where the
 * system keeps the page below that bar.
 */
export function StatusBarFade({ className }: { className?: string }) {
  const solid = useSolidGlass();
  return (
    <div
      aria-hidden="true"
      data-glass-skip=""
      className={cn('pointer-events-none inset-x-0 h-[calc(var(--safe-top)*1.3)] mask-b-from-70% lg:hidden', solid ? 'bg-background/95' : 'bg-background/65 backdrop-blur-md', className)}
    />
  );
}
