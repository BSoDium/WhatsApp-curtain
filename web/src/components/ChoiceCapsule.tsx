import type { ReactNode, Ref } from 'react';
import { motion, type MotionValue } from 'motion/react';
import { FIELD_CAPSULE } from '@/lib/fieldCapsule';
import { cn } from '@/lib/utils';

interface ChoiceCapsuleProps {
  ref?: Ref<HTMLDivElement>;
  disabled?: boolean;
  // Lets a list that grows out of the capsule take the place of its surface.
  surfaceOpacity?: MotionValue<number>;
  className?: string;
  // The button, styled with `CHOICE_CAPSULE`.
  children: ReactNode;
}

/** The surface under a button that opens a list: that of the fields beside it, in CSS, so it is there from the first frame. */
export function ChoiceCapsule({ ref, disabled, surfaceOpacity, className, children }: ChoiceCapsuleProps) {
  return (
    <div ref={ref} className={cn('relative inline-flex min-w-0 max-w-full', disabled && 'opacity-50', className)}>
      <motion.div aria-hidden="true" className={cn('absolute inset-0', FIELD_CAPSULE)} style={{ opacity: surfaceOpacity }} />
      {children}
    </div>
  );
}
