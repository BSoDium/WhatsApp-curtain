interface RingSlice {
  center: number;
  outerRadius: number;
  innerRadius: number;
  // Clockwise from the top, in radians.
  startAngle: number;
  endAngle: number;
}

/**
 * The SVG path of a slice whose ends are rounded inside its own angles, so that rounding never makes it look larger.
 * A slice too short for full half-circles gets smaller corners. Not for a whole ring, which has no ends.
 */
export function ringSlicePath({ center, outerRadius, innerRadius, startAngle, endAngle }: RingSlice): string {
  const halfAngle = Math.min((endAngle - startAngle) / 2, Math.PI / 2);
  const sine = Math.sin(halfAngle);
  const fullCorner = (outerRadius - innerRadius) / 2;
  const outerCorner = Math.min(fullCorner, (outerRadius * sine) / (1 + sine));
  const innerCorner = sine < 1 ? Math.min(fullCorner, (innerRadius * sine) / (1 - sine)) : fullCorner;
  const outerInset = Math.asin(outerCorner / (outerRadius - outerCorner));
  const innerInset = Math.asin(innerCorner / (innerRadius + innerCorner));
  const outerSide = (outerRadius - outerCorner) * Math.cos(outerInset);
  const innerSide = (innerRadius + innerCorner) * Math.cos(innerInset);

  const point = (radius: number, angle: number) => `${(center + radius * Math.sin(angle)).toFixed(3)} ${(center - radius * Math.cos(angle)).toFixed(3)}`;
  const arc = (radius: number, sweep: 0 | 1, to: string, large = false) => `A${radius} ${radius} 0 ${large ? 1 : 0} ${sweep} ${to}`;
  const isLarge = (inset: number) => endAngle - startAngle - 2 * inset > Math.PI;

  return [
    `M${point(outerRadius, startAngle + outerInset)}`,
    arc(outerRadius, 1, point(outerRadius, endAngle - outerInset), isLarge(outerInset)),
    arc(outerCorner, 1, point(outerSide, endAngle)),
    `L${point(innerSide, endAngle)}`,
    arc(innerCorner, 1, point(innerRadius, endAngle - innerInset)),
    arc(innerRadius, 0, point(innerRadius, startAngle + innerInset), isLarge(innerInset)),
    arc(innerCorner, 1, point(innerSide, startAngle)),
    `L${point(outerSide, startAngle)}`,
    arc(outerCorner, 1, point(outerRadius, startAngle + outerInset)),
    'Z',
  ].join('');
}

/**
 * Where each slice starts and ends, clockwise from the top, with `gapAngle` between them. A share too small to see gets
 * `minAngle`, taken from the larger slices in proportion, so that no slice ever runs into the next one.
 */
export function sliceAngles(shares: number[], gapAngle: number, minAngle: number): { startAngle: number; endAngle: number }[] {
  const room = 2 * Math.PI - shares.length * gapAngle;
  const raised = new Set<number>();
  const widthOfRest = () => {
    const rest = shares.reduce((sum, share, index) => (raised.has(index) ? sum : sum + share), 0);
    return (share: number) => (share / rest) * (room - raised.size * minAngle);
  };
  let widthOf = widthOfRest();
  const findTooSmall = () => shares.findIndex((share, index) => !raised.has(index) && widthOf(share) < minAngle);
  // Raising one slice narrows the others, which can bring another below the minimum.
  for (let index = findTooSmall(); index !== -1; index = findTooSmall()) {
    raised.add(index);
    widthOf = widthOfRest();
  }

  let next = gapAngle / 2;
  return shares.map((share, index) => {
    const startAngle = next;
    const endAngle = startAngle + (raised.has(index) ? minAngle : widthOf(share));
    next = endAngle + gapAngle;
    return { startAngle, endAngle };
  });
}
