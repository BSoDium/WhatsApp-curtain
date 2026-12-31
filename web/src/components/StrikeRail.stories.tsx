import type { Meta, StoryObj } from '@storybook/react-vite';
import { StrikeRail } from './StrikeRail';

const meta = {
  title: 'Components/StrikeRail',
  component: StrikeRail,
  decorators: [
    (Story) => (
      <div className="relative h-16 w-40">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StrikeRail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Middle: Story = {};

export const Top: Story = { args: { end: 'top' } };

export const Bottom: Story = { args: { end: 'bottom' } };
