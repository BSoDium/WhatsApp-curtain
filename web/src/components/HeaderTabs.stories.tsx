import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { HeaderTabs } from './HeaderTabs';

const meta = {
  title: 'Components/HeaderTabs',
  component: HeaderTabs,
  args: { onSelect: fn(), onReselect: fn(), openPanel: null, placement: 'header' },
  render: function SelectableToolbar(args) {
    const [openPanel, setOpenPanel] = useState(args.openPanel);
    return (
      <HeaderTabs
        {...args}
        openPanel={openPanel}
        onSelect={(panel) => {
          setOpenPanel(panel);
          args.onSelect(panel);
        }}
      />
    );
  },
} satisfies Meta<typeof HeaderTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Header: Story = {};

export const InTitleBar: Story = {
  args: { placement: 'title-bar' },
};

export const SelectsATab: Story = {
  play: async ({ args, canvasElement }) => {
    const policy = within(canvasElement).getByRole('tab', { name: 'Policy' });
    await userEvent.click(policy);
    await expect(args.onSelect).toHaveBeenCalledWith('policy');
    await expect(policy).toHaveAttribute('aria-selected', 'true');
  },
};
