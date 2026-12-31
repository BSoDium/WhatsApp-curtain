// Keyed to the table's own width, not the viewport: the sheet is resizable, so a wide screen can still host a narrow table.
// A wide table has five columns. A narrow one keeps only the message's cell, which then holds the rest too.
export const ACTIVITY_COLUMNS = 5;
export const WIDE_HEADER = 'hidden @[64rem]:table-header-group';
export const WIDE_FLEX = 'hidden @[64rem]:flex';
export const NARROW_ONLY = '@[64rem]:hidden';

// The rows stand on cards of their own, which the cells draw: collapsed borders would leave their corners square. The kit's greys are made for the page's own background, and fade into this one.
export const ACTIVITY_TABLE =
  'table-fixed border-separate border-spacing-0 [--muted-foreground:var(--group-muted-foreground)] [--muted:var(--group-selected)] [--secondary:var(--group-selected)]';

export const CARD_ROW = 'group/row border-0 bg-transparent hover:bg-transparent has-aria-expanded:bg-transparent *:bg-(--row-fill) [--row-fill:var(--group)]';
export const ACTIVITY_ROW = `${CARD_ROW} hover:[--row-fill:var(--group-hover)] has-aria-expanded:[--row-fill:var(--group-hover)]`;

// Rows are divided like the contact list's, from where the text starts to the edge.
const DIVIDER = 'relative before:absolute before:top-0 before:right-0 before:h-px before:bg-border group-data-first/row:before:hidden';
const ALL_CORNERS = 'group-data-first/row:rounded-t-2xl group-data-last/row:rounded-b-2xl';
const LEFT_CORNERS = 'first:group-data-first/row:rounded-tl-2xl first:group-data-last/row:rounded-bl-2xl';

export const FULL_CELL = `whitespace-normal ${ALL_CORNERS}`;
export const WIDE_CELL = `hidden px-4 py-2.5 align-top before:left-0 first:before:left-4 pointer-coarse:py-3 @[64rem]:table-cell ${DIVIDER} ${LEFT_CORNERS}`;
export const MESSAGE_CELL = `px-4 py-3 align-top whitespace-normal before:left-4 @[64rem]:rounded-l-none! @[64rem]:before:left-0 @[64rem]:pointer-fine:py-2.5 ${DIVIDER} ${ALL_CORNERS}`;
