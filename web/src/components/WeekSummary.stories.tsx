import type { Meta, StoryObj } from '@storybook/react-vite';
import { FIXTURE_RECAP, FIXTURE_RECAP_QUIET } from '@/lib/fixtures';
import { WeekSummary } from './WeekSummary';

const meta = {
  title: 'Components/WeekSummary',
  component: WeekSummary,
  args: { recap: FIXTURE_RECAP },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WeekSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Week: Story = {};

export const ShadowMode: Story = { args: { recap: { ...FIXTURE_RECAP, shadow: true } } };

export const UnderWay: Story = { args: { recap: { ...FIXTURE_RECAP, inProgress: true, nextWeek: null } } };

export const Quiet: Story = { args: { recap: FIXTURE_RECAP_QUIET } };
