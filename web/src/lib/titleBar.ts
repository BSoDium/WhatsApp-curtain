/** The part of an installed app's title bar that the window buttons leave free, in page coordinates. */
export interface TitleBarArea {
  x: number;
  width: number;
  height: number;
}

export const TITLE_BAR_CONTROL_HEIGHT_PX = 40;
const MIN_TOP_PX = 6;
const GAP_TO_BUTTONS_PX = 8;

/** Where the header's top row has to start to be centred on the window buttons, or as close as a bar shorter than the row allows. */
export function titleBarRowTop({ height }: TitleBarArea): number {
  return Math.max(MIN_TOP_PX, (height - TITLE_BAR_CONTROL_HEIGHT_PX) / 2);
}

/** The title bar, or the header's row with an even margin around it where that is taller. */
export function titleBarRowHeight(area: TitleBarArea): number {
  return 2 * titleBarRowTop(area) + TITLE_BAR_CONTROL_HEIGHT_PX;
}

/** How far each end of a row spanning `left` to `right` has to move in to clear the window buttons. */
export function titleBarRowInsets(area: TitleBarArea, left: number, right: number): { left: number; right: number } {
  return {
    left: Math.max(0, area.x + GAP_TO_BUTTONS_PX - left),
    right: Math.max(0, right - (area.x + area.width - GAP_TO_BUTTONS_PX)),
  };
}

/** Whether a box that reaches out by `reach` on one side would run past the free part of the title bar it sits in. */
export function reachesWindowButtons(area: TitleBarArea, box: { top: number; left: number; right: number }, side: 'left' | 'right', reach: number): boolean {
  if (box.top >= area.height) return false;
  const room = side === 'left' ? box.left - area.x : area.x + area.width - box.right;
  return room < reach;
}
