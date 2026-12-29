import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { PhoneTabBar } from './PhoneTabBar';

const meta = {
  title: 'Components/PhoneTabBar',
  component: PhoneTabBar,
  args: { onSelect: fn(), onReselect: fn(), openPanel: null },
  render: function SelectableBar(args) {
    const [openPanel, setOpenPanel] = useState(args.openPanel);
    return (
      <PhoneTabBar
        {...args}
        openPanel={openPanel}
        onSelect={(panel) => {
          setOpenPanel(panel);
          args.onSelect(panel);
        }}
      />
    );
  },
  decorators: [
    (Story) => (
      <div className="relative isolate w-96 p-4">
        <ul className="space-y-2">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="rounded-xl bg-emerald-500/20 px-3 py-2">
              Contact {i + 1}
            </li>
          ))}
        </ul>
        <div className="absolute inset-x-4 bottom-8 flex justify-center">
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof PhoneTabBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SelectsATab: Story = {
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('tab', { name: 'Policy' }));
    await expect(args.onSelect).toHaveBeenCalledWith('policy');
  },
};
