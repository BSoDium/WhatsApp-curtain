import { FlaskConical, X } from 'lucide-react';
import { testCaption } from '@/lib/modelTestText';
import type { ModelTestControls } from '@/lib/useModelTest';
import { FieldNote } from './FieldNote';
import { PillButton } from './PillButton';
import { PillLabel } from './PillLabel';
import { SmoothHeight } from './SmoothHeight';

interface ModelTestProps extends ModelTestControls {
  // How many models a test would ask.
  modelCount: number;
}

/** Starts the test of the models in the list, or stops it. */
export function ModelTestButton({ status, start, stop, modelCount }: ModelTestProps) {
  if (!status) return null;
  if (status.test?.running) {
    return (
      <PillButton onClick={stop}>
        <PillLabel icon={X} label="Stop the test" />
      </PillButton>
    );
  }
  const models = modelCount === 1 ? 'this model' : 'these models';
  return (
    <PillButton onClick={start}>
      <PillLabel icon={FlaskConical} label={status.test ? 'Test again' : `Test ${models}`} />
    </PillButton>
  );
}

/** What the test takes or is worth, under its button, and why it didn't start. */
export function ModelTestNote({ status, error, modelCount }: ModelTestProps) {
  if (!status) return null;
  return (
    <div className="pt-2.5">
      <SmoothHeight>
        {error && (
          <div className="mb-2">
            <FieldNote tone="error">{error}</FieldNote>
          </div>
        )}
        <p className="text-xs text-foreground/70">{testCaption(status, modelCount)}</p>
      </SmoothHeight>
    </div>
  );
}
