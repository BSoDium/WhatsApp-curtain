import { fn } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Dialog } from 'radix-ui';
import { BottomCard } from './BottomCard';

const meta = {
  title: 'Components/BottomCard',
  component: BottomCard,
  args: {
    open: true,
    onClose: fn(),
    children: (
      <div className="px-4 py-3">
        <Dialog.Title className="pr-10 text-lg font-semibold">A card at the bottom</Dialog.Title>
        <Dialog.Description className="mt-1 text-sm text-foreground/70">Drag it down, or press outside it, to send it away.</Dialog.Description>
      </div>
    ),
  },
} satisfies Meta<typeof BottomCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
