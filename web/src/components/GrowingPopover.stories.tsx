import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { PopoverTitle } from '@/components/ui/popover';
import { GrowingPopover } from './GrowingPopover';
import { PillButton } from './PillButton';

const meta = {
  title: 'Components/GrowingPopover',
  component: GrowingPopover,
  args: {
    open: false,
    onOpenChange: () => undefined,
    align: 'start',
    'aria-label': 'About this contact',
    className: 'gap-1 p-4',
    trigger: <PillButton>More…</PillButton>,
    children: (
      <>
        <PopoverTitle>About this contact</PopoverTitle>
        <p className="text-muted-foreground">The button turns into this panel, and back.</p>
      </>
    ),
  },
  render: function Openable(args) {
    const [open, setOpen] = useState(args.open);
    return <GrowingPopover {...args} open={open} onOpenChange={setOpen} />;
  },
} satisfies Meta<typeof GrowingPopover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

export const Open: Story = { args: { open: true } };
