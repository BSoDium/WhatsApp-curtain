export interface CardEdges {
  'data-first'?: true;
  'data-last'?: true;
}

/** Marks the rows where a card starts and ends, for the corners that `activityLayout` rounds. */
export function cardEdges(index: number, count: number): CardEdges {
  return { 'data-first': index === 0 || undefined, 'data-last': index === count - 1 || undefined };
}
