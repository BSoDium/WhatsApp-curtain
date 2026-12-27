import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { FIXTURE_RECAP } from '@/lib/fixtures';
import { WeekStepper } from './WeekStepper';

const meta = {
  title: 'Components/WeekStepper',
  component: WeekStepper,
  args: { recap: FIXTURE_RECAP, onStep: fn() },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WeekStepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Week: Story = {};

export const LatestWeek: Story = { args: { recap: { ...FIXTURE_RECAP, nextWeek: null } } };

export const Loading: Story = { args: { recap: null } };
