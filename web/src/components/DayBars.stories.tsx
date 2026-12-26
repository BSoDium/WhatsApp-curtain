import type { Meta, StoryObj } from '@storybook/react-vite';
import { FIXTURE_RECAP } from '@/lib/fixtures';
import { DayBars } from './DayBars';

const meta = {
  title: 'Components/DayBars',
  component: DayBars,
  args: { days: FIXTURE_RECAP.days },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DayBars>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Week: Story = {};

export const OneDay: Story = { args: { days: FIXTURE_RECAP.days.map((day, index) => ({ ...day, count: index === 2 ? 1 : 0 })) } };
