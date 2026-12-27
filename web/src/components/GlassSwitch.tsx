import type { ComponentProps } from 'react';
import { ModerationSwitch } from '@/components/ModerationSwitch';

type GlassSwitchProps = Pick<ComponentProps<typeof ModerationSwitch>, 'label' | 'checked' | 'disabled' | 'onCheckedChange'>;

/** A switch outside a list. The kit's own can't be used: it doesn't tell when its thumb reaches an end, which is when a phone should tick. */
export function GlassSwitch(props: GlassSwitchProps) {
  return <ModerationSwitch {...props} />;
}
