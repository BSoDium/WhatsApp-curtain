import { errorMessage } from './errorMessage';

// A save that settles faster than this goes straight to "Saved", rather than flashing a spinner first.
const SLOW_SAVE_MS = 400;
export const SAVED_CONFIRMATION_MS = 2000;
// Long enough to read what changed, see that it was a slip, and reach the button.
export const UNDO_OFFER_MS = 6000;

export interface SaveFailure {
  key: string;
  message: string;
  reason: string;
  retry: () => Promise<void>;
}

/** What a save changed, for a confirmation that names it. */
export interface SavedChange {
  label: string;
  outcome: string;
  from: string;
  to: string;
  // Left out when the old value can't be brought back.
  restore?: () => Promise<unknown>;
}

export interface SaveConfirmation {
  key: string;
  label: string;
  outcome: string;
  from: string;
  undo?: () => Promise<void>;
}

export interface SaveFeedbackState {
  phase: 'idle' | 'saving' | 'saved';
  pending: number;
  // The last named change, until the pill goes.
  confirmation: SaveConfirmation | null;
  failures: readonly SaveFailure[];
}

interface TrackedSave<T> {
  // Identifies what is being changed: a new save of it replaces its last failure.
  key: string;
  failureMessage: string;
  run: () => Promise<T>;
  // False when success is already reported elsewhere.
  confirm?: boolean;
  change?: SavedChange;
}

export type SaveResult<T> = { ok: true; value: T } | { ok: false; reason: string };

export function createSaveFeedback() {
  let state: SaveFeedbackState = { phase: 'idle', pending: 0, confirmation: null, failures: [] };
  let slowTimer: ReturnType<typeof setTimeout> | undefined;
  let savedTimer: ReturnType<typeof setTimeout> | undefined;
  const latestAttempt = new Map<string, symbol>();
  const listeners = new Set<() => void>();

  function update(patch: Partial<SaveFeedbackState>): void {
    state = { ...state, ...patch };
    for (const listener of listeners) listener();
  }

  function dismissFailure(key: string): void {
    if (state.failures.some((failure) => failure.key === key)) update({ failures: state.failures.filter((failure) => failure.key !== key) });
  }

  function startSavedTimer(): void {
    clearTimeout(savedTimer);
    savedTimer = setTimeout(
      () => {
        if (state.phase === 'saved') update({ phase: 'idle', confirmation: null });
      },
      state.confirmation?.undo ? UNDO_OFFER_MS : SAVED_CONFIRMATION_MS,
    );
  }

  function confirmationOf(key: string, change: SavedChange): SaveConfirmation {
    const { label, outcome, from, to, restore } = change;
    const last = state.confirmation;
    // Also when it was changed back by hand while the pill still offered to.
    if (last?.key === key && last.undo && last.from === to) return { key, label, outcome: 'Undone', from };
    if (!restore) return { key, label, outcome, from };

    let used = false;
    const confirmation: SaveConfirmation = {
      key,
      label,
      outcome,
      from,
      undo: async () => {
        if (used) return;
        used = true;
        clearTimeout(savedTimer);
        await restore();
        // Nothing was sent when the old value was already back.
        if (state.confirmation === confirmation) update({ phase: 'idle', confirmation: null });
      },
    };
    return confirmation;
  }

  function confirmSaved(key: string, change: SavedChange | undefined): void {
    update({ phase: 'saved', confirmation: change ? confirmationOf(key, change) : null });
    startSavedTimer();
  }

  /** Runs a save and reports it in the app's one save pill. Never throws: a failure is returned, and stays in the pill until it is retried, superseded or dismissed. */
  async function trackSave<T>(save: TrackedSave<T>): Promise<SaveResult<T>> {
    const { key, failureMessage, run, confirm = true, change } = save;
    const attempt = Symbol(key);
    latestAttempt.set(key, attempt);
    dismissFailure(key);
    update({ pending: state.pending + 1 });
    if (state.pending === 1) slowTimer = setTimeout(() => update({ phase: 'saving' }), SLOW_SAVE_MS);

    let result: SaveResult<T>;
    try {
      result = { ok: true, value: await run() };
    } catch (error: unknown) {
      console.error(failureMessage, error);
      result = { ok: false, reason: errorMessage(error) };
    }

    const superseded = latestAttempt.get(key) !== attempt;
    if (!superseded) latestAttempt.delete(key);
    update({ pending: state.pending - 1 });
    const settled = state.pending === 0;
    if (settled) clearTimeout(slowTimer);

    if (!result.ok && !superseded) {
      const failure: SaveFailure = {
        key,
        message: failureMessage,
        reason: result.reason,
        // The press can blur a field, which saves a newer value first. The fading pill still gets the click, and must not send the old value over it.
        retry: async () => {
          if (state.failures.includes(failure)) await trackSave(save);
        },
      };
      update({ failures: [...state.failures, failure] });
    }
    if (settled) {
      if (result.ok && confirm) confirmSaved(key, change);
      else update({ phase: 'idle', confirmation: null });
    }
    return result;
  }

  return {
    trackSave,
    // The pill stays while it is pointed at or focused, so that it can't go from under a hand on its way to Undo.
    holdConfirmation: () => clearTimeout(savedTimer),
    releaseConfirmation: startSavedTimer,
    dismissFailures: () => update({ failures: [] }),
    getState: () => state,
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export const saveFeedback = createSaveFeedback();
export const { trackSave } = saveFeedback;
