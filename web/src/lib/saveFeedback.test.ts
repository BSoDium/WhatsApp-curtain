import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSaveFeedback, SAVED_CONFIRMATION_MS, UNDO_OFFER_MS } from './saveFeedback';

const LONGER_THAN_SLOW_MS = 1000;

function deferred() {
  let resolve!: () => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('createSaveFeedback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('confirms a fast save without a saving phase, then goes idle', async () => {
    const feedback = createSaveFeedback();
    const phases: string[] = [];
    feedback.subscribe(() => phases.push(feedback.getState().phase));
    const result = await feedback.trackSave({ key: 'a', failureMessage: 'x', run: async () => 7 });
    expect(result).toEqual({ ok: true, value: 7 });
    expect(feedback.getState().phase).toBe('saved');
    expect(phases).not.toContain('saving');
    vi.advanceTimersByTime(SAVED_CONFIRMATION_MS);
    expect(feedback.getState().phase).toBe('idle');
  });

  it('says saving when slow, and saved only once every save has settled', async () => {
    const feedback = createSaveFeedback();
    const first = deferred();
    const second = deferred();
    const a = feedback.trackSave({ key: 'a', failureMessage: 'x', run: () => first.promise });
    const b = feedback.trackSave({ key: 'b', failureMessage: 'x', run: () => second.promise });
    vi.advanceTimersByTime(LONGER_THAN_SLOW_MS);
    expect(feedback.getState().phase).toBe('saving');
    first.resolve();
    await a;
    expect(feedback.getState().phase).toBe('saving');
    second.resolve();
    await b;
    expect(feedback.getState().phase).toBe('saved');
  });

  it('restarts the confirmation when another save succeeds', async () => {
    const feedback = createSaveFeedback();
    const save = () => feedback.trackSave({ key: 'a', failureMessage: 'x', run: async () => {} });
    await save();
    vi.advanceTimersByTime(SAVED_CONFIRMATION_MS - 1);
    await save();
    vi.advanceTimersByTime(SAVED_CONFIRMATION_MS - 1);
    expect(feedback.getState().phase).toBe('saved');
  });

  it('keeps a failure until its retry succeeds', async () => {
    const feedback = createSaveFeedback();
    const run = vi.fn().mockRejectedValueOnce(new Error('locked')).mockResolvedValueOnce(undefined);
    const result = await feedback.trackSave({ key: 'a', failureMessage: "Couldn't save A", run });
    expect(result).toEqual({ ok: false, reason: 'Locked.' });
    await feedback.trackSave({ key: 'b', failureMessage: 'x', run: async () => {} });
    vi.advanceTimersByTime(SAVED_CONFIRMATION_MS * 10);
    expect(feedback.getState().failures).toMatchObject([{ key: 'a', message: "Couldn't save A", reason: 'Locked.' }]);
    await feedback.getState().failures[0].retry();
    expect(run).toHaveBeenCalledTimes(2);
    expect(feedback.getState().failures).toEqual([]);
    expect(feedback.getState().phase).toBe('saved');
  });

  it('ignores the failure of a save that a newer one replaced', async () => {
    const feedback = createSaveFeedback();
    const old = deferred();
    const first = feedback.trackSave({ key: 'a', failureMessage: 'x', run: () => old.promise });
    await feedback.trackSave({ key: 'a', failureMessage: 'x', run: async () => {} });
    old.reject(new Error('late'));
    await first;
    expect(feedback.getState().failures).toEqual([]);
  });

  it('ignores the retry of a failure that a newer save replaced', async () => {
    const feedback = createSaveFeedback();
    const old = vi.fn().mockRejectedValue(new Error('locked'));
    await feedback.trackSave({ key: 'a', failureMessage: 'x', run: old });
    const [failure] = feedback.getState().failures;
    await feedback.trackSave({ key: 'a', failureMessage: 'x', run: async () => {} });
    await failure.retry();
    expect(old).toHaveBeenCalledTimes(1);
  });

  it('sends one request for a double press on retry', async () => {
    const feedback = createSaveFeedback();
    const run = vi.fn().mockRejectedValueOnce(new Error('locked')).mockResolvedValue(undefined);
    await feedback.trackSave({ key: 'a', failureMessage: 'x', run });
    const [failure] = feedback.getState().failures;
    await Promise.all([failure.retry(), failure.retry()]);
    expect(run).toHaveBeenCalledTimes(2);
  });

  describe('with a named change', () => {
    function switchable(initial: string) {
      const feedback = createSaveFeedback();
      const sent: string[] = [];
      let stored = initial;
      const set = async (to: string): Promise<void> => {
        const from = stored;
        await feedback.trackSave({
          key: 'a',
          failureMessage: 'x',
          change: { label: 'Debug mode', outcome: 'Saved', from, to, restore: () => set(from) },
          run: async () => {
            sent.push(to);
            stored = to;
          },
        });
      };
      return { feedback, sent, set, confirmation: () => feedback.getState().confirmation };
    }

    it('offers to undo for longer than a plain confirmation lasts', async () => {
      const { feedback, set, confirmation } = switchable('0');
      await set('1');
      expect(confirmation()).toMatchObject({ label: 'Debug mode', outcome: 'Saved' });
      vi.advanceTimersByTime(UNDO_OFFER_MS - 1);
      expect(feedback.getState().phase).toBe('saved');
      vi.advanceTimersByTime(1);
      expect(feedback.getState()).toMatchObject({ phase: 'idle', confirmation: null });
    });

    it('saves the old value once for a double press, and says it is undone', async () => {
      const { feedback, sent, set, confirmation } = switchable('0');
      await set('1');
      const { undo } = confirmation()!;
      await Promise.all([undo?.(), undo?.()]);
      expect(sent).toEqual(['1', '0']);
      expect(confirmation()).toMatchObject({ outcome: 'Undone' });
      expect(confirmation()?.undo).toBeUndefined();
      vi.advanceTimersByTime(SAVED_CONFIRMATION_MS);
      expect(feedback.getState().phase).toBe('idle');
    });

    it('counts changing it back by hand as undone, and the next change as a new one', async () => {
      const { set, confirmation } = switchable('0');
      await set('1');
      await set('0');
      expect(confirmation()?.outcome).toBe('Undone');
      await set('1');
      expect(confirmation()?.outcome).toBe('Saved');
      expect(confirmation()?.undo).toBeDefined();
    });

    it('goes when there is nothing left to undo', async () => {
      const feedback = createSaveFeedback();
      await feedback.trackSave({ key: 'a', failureMessage: 'x', change: { label: 'A', outcome: 'Saved', from: '0', to: '1', restore: async () => {} }, run: async () => {} });
      await feedback.getState().confirmation?.undo?.();
      expect(feedback.getState()).toMatchObject({ phase: 'idle', confirmation: null });
    });

    it('stays while it is held', async () => {
      const { feedback, set } = switchable('0');
      await set('1');
      feedback.holdConfirmation();
      vi.advanceTimersByTime(UNDO_OFFER_MS * 5);
      expect(feedback.getState().phase).toBe('saved');
      feedback.releaseConfirmation();
      vi.advanceTimersByTime(UNDO_OFFER_MS);
      expect(feedback.getState().phase).toBe('idle');
    });
  });

  it('leaves out the confirmation when asked to', async () => {
    const feedback = createSaveFeedback();
    await feedback.trackSave({ key: 'a', failureMessage: 'x', confirm: false, run: async () => {} });
    expect(feedback.getState().phase).toBe('idle');
  });
});
