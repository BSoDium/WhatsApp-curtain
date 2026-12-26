import { describe, expect, it } from 'vitest';
import { ringSlicePath, sliceAngles } from './ringSlice';

const RING = { center: 32, outerRadius: 32, innerRadius: 23 };

function pointAngles(path: string): number[] {
  return [...path.matchAll(/(-?[\d.]+) (-?[\d.]+)(?=[MLAZ])/g)].map(([, x, y]) => Math.atan2(Number(x) - RING.center, RING.center - Number(y)));
}

describe('ringSlicePath', () => {
  it.each([0.02, 0.2, 1, 3])('keeps a slice of %f rad within its own angles', (endAngle) => {
    const path = ringSlicePath({ ...RING, startAngle: 0, endAngle });
    const angles = pointAngles(path);
    expect(path).not.toContain('NaN');
    expect(angles).toHaveLength(9);
    expect(Math.min(...angles)).toBeGreaterThanOrEqual(-0.001);
    expect(Math.max(...angles)).toBeLessThanOrEqual(endAngle + 0.001);
  });

  it('rounds the ends fully when there is room, and less on a sliver', () => {
    expect(ringSlicePath({ ...RING, startAngle: 0, endAngle: 1 })).toContain('A4.5 4.5');
    expect(ringSlicePath({ ...RING, startAngle: 0, endAngle: 0.1 })).not.toContain('A4.5 4.5');
  });

  it('takes the long way round for more than half of the ring', () => {
    expect(ringSlicePath({ ...RING, startAngle: 0, endAngle: 5 })).toContain('A32 32 0 1 1');
  });
});

describe('sliceAngles', () => {
  const widths = (shares: number[]) => sliceAngles(shares, 0.1, 0.2).map(({ startAngle, endAngle }) => endAngle - startAngle);

  it('gives every slice its share of the ring between the gaps', () => {
    const [half, quarter] = widths([0.5, 0.25, 0.25]);
    expect(half).toBeCloseTo((2 * Math.PI - 0.3) / 2);
    expect(quarter).toBeCloseTo(half / 2);
  });

  it('keeps tiny slices visible without running into the first one', () => {
    const angles = sliceAngles([0.6, 0.398, 0.001, 0.001], 0.1, 0.2);
    expect(widths([0.6, 0.398, 0.001, 0.001]).slice(2)).toEqual([expect.closeTo(0.2), expect.closeTo(0.2)]);
    expect(angles.at(-1)?.endAngle).toBeCloseTo(2 * Math.PI - 0.05);
    for (const [index, { startAngle }] of angles.slice(1).entries()) expect(startAngle - angles[index].endAngle).toBeCloseTo(0.1);
  });
});
