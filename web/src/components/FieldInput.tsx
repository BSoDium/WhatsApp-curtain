import type { ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { FIELD_CAPSULE } from '@/lib/fieldCapsule';
import { cn } from '@/lib/utils';

/** A one-line field in the capsule that `GlassSelect` has at rest. */
export function FieldInput({ className, ...props }: ComponentProps<typeof Input>) {
  return <Input className={cn(FIELD_CAPSULE, 'px-3.5', className)} {...props} />;
}
