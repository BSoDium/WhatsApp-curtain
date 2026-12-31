import { cn } from '@/lib/utils';

/** A solid gavel. At this size, the outlined one that lucide has looks like a hammer or a brush. */
export function GavelIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn('size-5.5', className)} fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
      <path d="M12.2 11.8 3.4 20.6" strokeWidth={3.75} />
      <path d="m9.25 7.75 5-5 7 7-5 5z" fill="currentColor" stroke="none" />
      <path d="m7.75 8.25 6.5-6.5M15.75 16.25l6.5-6.5" strokeWidth={2.25} />
    </svg>
  );
}
