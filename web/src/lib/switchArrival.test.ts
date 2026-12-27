import { describe, expect, it } from 'vitest';
import { watchArrivals } from './switchArrival';

function arrivals(startOn: boolean, positions: number[]): number[] {
  const arrive = watchArrivals(startOn);
  return positions.filter((position) => arrive(position));
}

describe('watchArrivals', () => {
  it('reports the far end once, not the way there or the bounce', () => {
    expect(arrivals(false, [0, 0.3, 0.7, 0.99, 1.04, 0.97, 1])).toEqual([0.99]);
  });

  it('says nothing for a thumb that turns back before the end', () => {
    expect(arrivals(true, [1, 0.6, 0.2, 0.7, 1])).toEqual([]);
  });

  it('reports each end of a drag there and back', () => {
    expect(arrivals(true, [1, 0.5, 0, 0, 0.5, 1])).toEqual([0, 1]);
  });
});
