import { Tabs } from 'radix-ui';
import { GlassPill } from '@/components/GlassPill';
import { APP_TABS, panelOf, tabOf } from '@/lib/appTabs';
import { TITLE_BAR_MORPH } from '@/lib/paneMotion';
import { cn } from '@/lib/utils';
import type { PanelName } from '@/lib/urlState';

export interface AppTabsProps {
  // null = no panel is open, which selects the contact list.
  openPanel: PanelName | null;
  onSelect: (panel: PanelName | null) => void;
  // The tab of the page already on screen was pressed.
  onReselect: () => void;
}

interface SolidTabsProps extends AppTabsProps {
  // Floating over the contact list on phones, it has icons above labels, like a native tab bar.
  placement: 'header' | 'title-bar' | 'floating';
}

const TAB_SIZES = {
  header: 'h-9 px-4 text-sm font-semibold @max-[42rem]/header:px-3',
  'title-bar': 'h-8 px-3.5 text-sm font-semibold @max-[42rem]/header:px-3',
  floating: 'h-13 w-18 text-[11px] font-medium',
};
const CONTENT_LAYOUTS = {
  header: 'gap-2',
  'title-bar': 'gap-2',
  floating: 'flex-col gap-0.5',
};
const ICON_SIZES = {
  header: 'size-4 @max-[42rem]/header:hidden',
  'title-bar': 'size-4 @max-[42rem]/header:hidden',
  floating: 'size-5.5',
};

/** The app's pages for a device that asked for no glass, which the kit can't draw its tab bar without. */
export function SolidTabs({ placement, openPanel, onSelect, onReselect }: SolidTabsProps) {
  const selected = tabOf(openPanel);

  return (
    <Tabs.Root value={selected} activationMode="manual">
      <Tabs.List asChild aria-label="Control panels">
        <GlassPill placement={placement === 'floating' ? 'floating' : 'resting'} className={cn(TITLE_BAR_MORPH, placement === 'title-bar' ? 'p-[3px]' : 'p-1', 'gap-0.5')}>
          {APP_TABS.map(({ name, label, icon: Icon }) => (
            <Tabs.Trigger
              key={name}
              value={name}
              // The pages are rendered by the app, outside this Tabs.Root, so the ids Radix would point at don't exist.
              aria-controls={undefined}
              className={cn(
                'group/tab relative inline-flex cursor-pointer items-center justify-center rounded-full whitespace-nowrap outline-none select-none focus-visible:ring-2 focus-visible:ring-ring',
                'transition-[background-color,color] duration-200',
                TITLE_BAR_MORPH,
                TAB_SIZES[placement],
                name === selected ? 'bg-[#ededef] text-foreground dark:bg-neutral-700' : 'text-foreground/70 hover:bg-foreground/3 dark:hover:bg-foreground/6 hover:text-foreground',
              )}
              onClick={() => {
                if (name === selected) onReselect();
                else onSelect(panelOf(name));
              }}
            >
              <span className={cn('inline-flex items-center justify-center transition-[scale] duration-200 group-active/tab:scale-95 motion-reduce:group-active/tab:scale-100', CONTENT_LAYOUTS[placement])}>
                <Icon aria-hidden="true" className={cn('shrink-0', ICON_SIZES[placement])} />
                <span>{label}</span>
              </span>
            </Tabs.Trigger>
          ))}
        </GlassPill>
      </Tabs.List>
    </Tabs.Root>
  );
}
