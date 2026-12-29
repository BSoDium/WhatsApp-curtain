import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { SolidTabs } from './SolidTabs';

const meta = {
  title: 'Components/SolidTabs',
  component: SolidTabs,
  args: { onSelect: fn(), onReselect: fn(), openPanel: null, placement: 'header' },
  render: function SelectableToolbar(args) {
    const [openPanel, setOpenPanel] = useState(args.openPanel);
    return (
      <SolidTabs
        {...args}
        openPanel={openPanel}
        onSelect={(panel) => {
          setOpenPanel(panel);
          args.onSelect(panel);
        }}
      />
    );
  },
} satisfies Meta<typeof SolidTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Header: Story = {};

export const InTitleBar: Story = {
  args: { placement: 'title-bar' },
};

export const Floating: Story = {
  args: { placement: 'floating' },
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
        <div className="absolute inset-x-0 bottom-8 flex justify-center">
          <Story />
        </div>
      </div>
    ),
  ],
};
