import { describe, expect, it } from 'vitest';
import { coveredHeight } from './coveredHeight';

describe('coveredHeight', () => {
  it('adds the gesture bar when the page is drawn behind it', () => {
    expect(coveredHeight(312, 24)).toBe(336);
  });

  it('is the keyboard alone when the page ends above the bar', () => {
    expect(coveredHeight(312, 0)).toBe(312);
  });

  it('is nothing while the keyboard is closed', () => {
    expect(coveredHeight(0, 24)).toBe(0);
  });
});
