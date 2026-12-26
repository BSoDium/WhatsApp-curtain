import type { Meta, StoryObj } from '@storybook/react-vite';
import { FIXTURE_RECAP } from '@/lib/fixtures';
import { RecapTiles } from './RecapTiles';

const meta = {
  title: 'Components/RecapTiles',
  component: RecapTiles,
  args: { recap: FIXTURE_RECAP },
  decorators: [
    (Story) => (
      <div className="@container max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RecapTiles>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Week: Story = {};

export const Loading: Story = { args: { recap: null } };
