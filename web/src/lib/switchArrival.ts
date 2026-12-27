// A spring only creeps up to its target, so this close counts as there. Less than half a pixel.
const ARRIVED_WITHIN = 0.02;

/**
 * Watches a switch's thumb, from 0 (off) to 1 (on). The function it returns takes
 * each new position and says whether the thumb has just reached the other end.
 * Leaving an end and coming back to it is no arrival, and neither is the bounce there.
 */
export function watchArrivals(startOn: boolean): (position: number) => boolean {
  let on = startOn;
  return (position) => {
    const arrived = on ? position <= ARRIVED_WITHIN : position >= 1 - ARRIVED_WITHIN;
    if (arrived) on = !on;
    return arrived;
  };
}
