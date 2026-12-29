const TOUCH_QUERY = '(pointer: coarse)';

/** For `onOpenAutoFocus`: focuses the popover instead of its first field or button. */
export function focusContent(event: Event): void {
  event.preventDefault();
  (event.currentTarget as HTMLElement).focus();
}

/** The same, only on a touch screen, where a focused search field would bring up the keyboard over the list. */
export function focusFieldWithoutKeyboard(event: Event): void {
  if (window.matchMedia(TOUCH_QUERY).matches) focusContent(event);
}
