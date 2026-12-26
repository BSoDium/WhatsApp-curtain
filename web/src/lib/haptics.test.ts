import { afterEach, describe, expect, it, vi } from 'vitest';
import { hapticTick } from './haptics';

afterEach(() => vi.unstubAllGlobals());

describe('hapticTick', () => {
  it('does nothing in a browser that cannot vibrate', () => {
    vi.stubGlobal('navigator', {});
    expect(hapticTick).not.toThrow();
  });

  it('vibrates once where the browser can', () => {
    const vibrate = vi.fn(() => true);
    vi.stubGlobal('navigator', { vibrate });
    hapticTick();
    expect(vibrate).toHaveBeenCalledOnce();
  });
});
