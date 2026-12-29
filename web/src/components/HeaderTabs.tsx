import type { MouseEvent } from 'react';
import { GlassTabBar } from '@/components/liquid-glass/glass-tab-bar';
import { SolidTabs, type AppTabsProps } from '@/components/SolidTabs';
import { APP_TABS, isReselect, panelOf, tabOf } from '@/lib/appTabs';
import { FIELD_GLASS } from '@/lib/glassLook';
import { TITLE_BAR_MORPH } from '@/lib/paneMotion';
import { NO_PRESS_LIGHT } from '@/lib/pressLight';
import { useSolidGlass } from '@/lib/solidGlass';
import { cn } from '@/lib/utils';

const ITEMS = APP_TABS.map(({ name, label, icon: Icon }) => ({ value: name, label, icon: <Icon strokeWidth={2.25} /> }));

const BAR = [
  // The kit colours the current tab like a link. On a Mac only the pill marks it.
  '[--tab-bar-accent:var(--foreground)]',
  '[&_[role=tablist]]:text-foreground/70! [&_[role=tab]]:transition-colors [&_[role=tab]]:duration-200 [&_[role=tab]:hover]:text-foreground',
  // The focus ring goes round the pill, which is a little wider than the tab the kit draws it on.
  '[&_[role=tab]]:ring-0! [&_[role=tablist]:not([data-glass-pointed]):has(:focus-visible)_[data-glass-highlight]]:ring-2 [&_[data-glass-highlight]]:ring-ring [&_[data-glass-highlight]]:ring-inset',
];
const TABS = '[&_[role=tab]]:flex-row [&_[role=tab]]:gap-2 [&_[role=tab]]:pt-0 [&_[role=tab]]:text-sm [&_[role=tab]]:leading-5 [&_[role=tab]]:tracking-normal';
const ICONS = '[&_[role=tab]>[aria-hidden]]:size-4 @max-[42rem]/header:[&_[role=tab]>[aria-hidden]]:hidden';
const SIZES = {
  header: 'w-120 @max-[42rem]/header:w-90 [&_[role=tablist]]:h-11',
  'title-bar': 'w-114 @max-[42rem]/header:w-86 [&_[role=tablist]]:h-10',
};
const MORPH = 'in-data-title-bar-switching:[&_[role=tablist]]:transition-[height] in-data-title-bar-switching:[&_[role=tablist]]:duration-500 in-data-title-bar-switching:[&_[role=tablist]]:ease-[cubic-bezier(0.19,0,0,1)]';

interface HeaderTabsProps extends AppTabsProps {
  // In an installed app's title bar they are a little slimmer, to stay level with the window buttons.
  placement: 'header' | 'title-bar';
}

/** The app's pages at the top of a wide window: the kit's tab bar in the shape of a Mac's, one row of equal tabs. Its pill fades into the glass and back, so no background appears or goes in a single frame. */
export function HeaderTabs({ placement, openPanel, onSelect, onReselect }: HeaderTabsProps) {
  const solid = useSolidGlass();

  if (solid) return <SolidTabs placement={placement} openPanel={openPanel} onSelect={onSelect} onReselect={onReselect} />;

  return (
    <div className={cn(BAR, TABS, ICONS, MORPH)} {...NO_PRESS_LIGHT} onClickCapture={(event: MouseEvent) => isReselect(event) && onReselect()}>
      <GlassTabBar
        {...FIELD_GLASS}
        surface="liquid"
        lens="frosted"
        aria-label="Control panels"
        items={ITEMS}
        value={tabOf(openPanel)}
        onValueChange={(tab) => onSelect(panelOf(tab))}
        className={cn(SIZES[placement], TITLE_BAR_MORPH)}
        // The kit sets a phone bar's width here, which would win over the class.
        style={{ width: undefined }}
      />
    </div>
  );
}
