import { expect, it, vi } from 'vitest';
import { drawsGlassFast } from './glassBenchmark';

const rounds = (...times: number[][]) => {
  let round = 0;
  return vi.fn(async () => times[Math.min(round++, times.length - 1)]);
};

it('passes a fast device after a single round', async () => {
  const timeRound = rounds([30, 4, 5, 4]);
  expect(await drawsGlassFast(timeRound, 0)).toBe(true);
  expect(timeRound).toHaveBeenCalledTimes(1);
});

it('passes a fast device that was busy at first', async () => {
  expect(await drawsGlassFast(rounds([90, 80, 85], [70, 60, 75], [40, 9, 30]), 0)).toBe(true);
});

it('fails a device that is slow in every round', async () => {
  expect(await drawsGlassFast(rounds([48, 45, 46]), 0)).toBe(false);
});

it('has no answer when nothing could be drawn', async () => {
  expect(await drawsGlassFast(rounds([]), 0)).toBeNull();
});
