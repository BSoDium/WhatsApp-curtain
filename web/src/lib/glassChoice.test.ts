import { expect, it } from 'vitest';
import { chooseGlass } from './glassChoice';

const UNTOUCHED = { override: null, fast: true, reducedTransparency: false };

it('follows the benchmark', () => {
  expect(chooseGlass(UNTOUCHED)).toEqual({ look: 'glass', recommended: 'glass', reason: 'fast' });
  expect(chooseGlass({ ...UNTOUCHED, fast: false })).toEqual({ look: 'solid', recommended: 'solid', reason: 'slow' });
});

it('starts with glass until the benchmark has run', () => {
  expect(chooseGlass({ ...UNTOUCHED, fast: null })).toEqual({ look: 'glass', recommended: 'glass', reason: 'untested' });
});

it('respects less transparency however fast the device is', () => {
  expect(chooseGlass({ ...UNTOUCHED, reducedTransparency: true })).toEqual({ look: 'solid', recommended: 'solid', reason: 'transparency' });
});

it('lets the person choose otherwise, without changing the recommendation', () => {
  expect(chooseGlass({ override: 'glass', fast: false, reducedTransparency: false })).toEqual({ look: 'glass', recommended: 'solid', reason: 'slow' });
  expect(chooseGlass({ ...UNTOUCHED, override: 'solid' })).toMatchObject({ look: 'solid', recommended: 'glass' });
});
