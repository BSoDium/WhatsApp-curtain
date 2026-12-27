import type { GlassChoice, GlassLook, GlassReason } from '@/lib/glassChoice';
import { ChoiceCards } from './ChoiceCards';
import { FieldNote } from './FieldNote';
import { PillButton } from './PillButton';
import { SettingRow } from './SettingRow';

const LOOKS: { id: GlassLook; title: string; description: string }[] = [
  { id: 'glass', title: 'Liquid glass', description: 'See-through and fluid. Needs a good graphics chip.' },
  { id: 'solid', title: 'Solid', description: 'Plain and opaque. Runs well on any device.' },
];

const REASONS: Record<Exclude<GlassReason, 'untested'>, string> = {
  fast: 'Liquid glass passed the speed test.',
  slow: 'Liquid glass was too slow in the speed test.',
  transparency: 'This device is set to reduce transparency.',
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
    if (testing) return 'Testing liquid glass on this device…';
    if (!tested) return 'Not tested on this device yet.';
    if (reason === 'slow' && look === 'glass') return <FieldNote tone="caution">Slow in the speed test, so it may stutter.</FieldNote>;
    return REASONS[reason];
  }

  return (
    <SettingRow title="Menus and buttons" description="Chosen for this device. Others keep their own.">
      <ChoiceCards label="Look of menus and buttons" value={look} choices={LOOKS} recommended={tested ? recommended : undefined} onValueChange={(id) => onChoose(id as GlassLook)} />
      <div className="mt-3 flex flex-col items-start gap-3 sm:min-h-8 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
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
