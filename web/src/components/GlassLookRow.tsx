import type { GlassChoice, GlassLook, GlassReason } from '@/lib/glassChoice';
import { ChoiceCards } from './ChoiceCards';
import { FieldNote } from './FieldNote';
import { PillButton } from './PillButton';
import { SettingRow } from './SettingRow';

const LOOKS: { id: GlassLook; title: string; description: string }[] = [
  { id: 'glass', title: 'Liquid glass', description: 'See-through, and it flows as it moves. Takes a capable graphics chip.' },
  { id: 'solid', title: 'Solid', description: 'Plain, opaque surfaces. Runs well on any device.' },
];

const REASONS: Record<Exclude<GlassReason, 'untested'>, string> = {
  fast: 'This device passed the speed test, so liquid glass suits it.',
  slow: 'Liquid glass was too slow in the speed test, so solid suits this device.',
  transparency: 'This device is set to reduce transparency, so solid suits it.',
};

interface GlassLookRowProps extends GlassChoice {
  testing: boolean;
  onChoose: (look: GlassLook) => void;
  onTest: () => void;
}

/** What controls are made of on this device, with the look that the speed test chose for it. */
export function GlassLookRow({ look, recommended, reason, testing, onChoose, onTest }: GlassLookRowProps) {
  const tested = reason !== 'untested';

  function renderReason() {
    if (testing) return 'Testing how fast this device draws liquid glass…';
    if (!tested) return 'Not tested on this device yet.';
    if (reason === 'slow' && look === 'glass') return <FieldNote tone="caution">Liquid glass was too slow in the speed test, so menus may stutter.</FieldNote>;
    return REASONS[reason];
  }

  return (
    <SettingRow title="Menus and buttons" description="Chosen to suit this device. You can change it here without affecting your other devices.">
      <ChoiceCards label="Look of menus and buttons" value={look} choices={LOOKS} recommended={tested ? recommended : undefined} onValueChange={(id) => onChoose(id as GlassLook)} />
      <div className="mt-3 flex min-h-8 items-center justify-between gap-4">
        <div role="status" className="min-w-0 text-sm text-foreground/70">
          {renderReason()}
        </div>
        {reason !== 'transparency' && (
          <PillButton disabled={testing} onClick={onTest}>
            {tested ? 'Test again' : 'Test'}
          </PillButton>
        )}
      </div>
    </SettingRow>
  );
}
