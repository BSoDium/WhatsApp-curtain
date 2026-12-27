import type { Ref } from 'react';
import { StatusBarFade } from '@/components/StatusBarFade';
import { useSolidGlass } from '@/lib/solidGlass';
import { cn } from '@/lib/utils';

interface PhoneTitleBarProps {
  title: string;
  // Gets `--title`, from 0 while the page's large title is in view to 1 once it has scrolled away, and `--stuck-below`, the height of what sticks under the bar.
  ref?: Ref<HTMLDivElement>;
}

// Must match `h-11` below and the offset of what sticks under the bar.
export const PHONE_TITLE_BAR_PX = 44;

/**
 * The small title that takes over at the top of the screen when the large one
 * scrolls away, as in Apple's own iPhone apps. Under a solid status bar it is
 * solid too. Where the page is drawn behind the status bar, contents show
 * blurred through both.
 */
export function PhoneTitleBar({ title, ref }: PhoneTitleBarProps) {
  const solid = useSolidGlass();
  return (
    // No height of its own, so it lies over the page instead of pushing it down. Hidden from screen readers, which have the page's heading.
    <div ref={ref} aria-hidden="true" className="pointer-events-none sticky top-(--safe-top) z-20 h-0 flex-none">
      <StatusBarFade className="absolute top-[calc(-1*var(--safe-top))]" />
      <div style={{ opacity: 'var(--title, 0)' }} className="absolute inset-x-0 top-0">
        {/* Each look has no height where the other applies: any top inset at all means that the page reaches behind the status bar. */}
        <div className="absolute inset-x-0 top-0 h-[max(0px,calc(4.25rem-var(--safe-top)*100))] overflow-hidden">
          <div className="h-11 bg-background" />
          <div className="h-6 bg-linear-to-b from-background to-transparent" />
        </div>
        <div
          data-glass-skip=""
          className={cn(
            'absolute inset-x-0 top-[calc(-1*var(--safe-top))] h-[min(var(--safe-top)*100,calc(var(--safe-top)+4.25rem+var(--stuck-below,0px)))] mask-b-from-[calc(100%-2rem)]',
            solid ? 'bg-background' : 'bg-background/50 backdrop-blur-lg',
          )}
        />
        <div className="relative flex h-11 items-center justify-center px-16">
          <span className="truncate text-[1.0625rem] font-semibold tracking-tight">{title}</span>
        </div>
      </div>
    </div>
  );
}
