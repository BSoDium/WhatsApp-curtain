import { afterEach, describe, expect, it, vi } from 'vitest';
import { haptic } from './haptics';

afterEach(() => vi.unstubAllGlobals());

describe('haptic', () => {
  it('does nothing in a browser that cannot vibrate', () => {
    vi.stubGlobal('navigator', {});
    expect(() => haptic('tap')).not.toThrow();
  });

  it('gives a switch a longer pulse than a tap', () => {
    const vibrate = vi.fn((_ms: number) => true);
    vi.stubGlobal('navigator', { vibrate });
    haptic('tap');
    haptic('toggle');
    const [[tap], [toggle]] = vibrate.mock.calls;
    expect(toggle).toBeGreaterThan(tap);
  });
});
