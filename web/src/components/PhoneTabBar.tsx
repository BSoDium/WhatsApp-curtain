import type { MouseEvent } from 'react';
import { GlassTabBar } from '@/components/liquid-glass/glass-tab-bar';
import { SolidTabs, type AppTabsProps } from '@/components/SolidTabs';
import { APP_TABS, isReselect, panelOf, tabOf } from '@/lib/appTabs';
import { FLOATING_GLASS } from '@/lib/glassLook';
import { useSolidGlass } from '@/lib/solidGlass';

const ITEMS = APP_TABS.map(({ name, label, icon: Icon }) => ({ value: name, label, icon: <Icon className="p-0.5" strokeWidth={2} /> }));

/** The app's pages at the bottom of a phone: the kit's tab bar, whose selection can be dragged along it. The kit can't draw it without glass, so a device that asked for none gets the header's tabs. */
export function PhoneTabBar({ openPanel, onSelect, onReselect }: AppTabsProps) {
  const solid = useSolidGlass();
  const selected = tabOf(openPanel);

  if (solid) return <SolidTabs placement="floating" openPanel={openPanel} onSelect={onSelect} onReselect={onReselect} />;

  return (
    <div className="max-w-full [--tab-bar-accent:var(--accent-text)]" onClickCapture={(event: MouseEvent) => isReselect(event) && onReselect()}>
      <GlassTabBar {...FLOATING_GLASS} surface="liquid" lens="frosted" aria-label="Control panels" items={ITEMS} value={selected} onValueChange={(tab) => onSelect(panelOf(tab))} />
    </div>
  );
}
