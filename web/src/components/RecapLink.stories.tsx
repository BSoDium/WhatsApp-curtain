import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { RecapLink } from './RecapLink';

const meta = {
  title: 'Components/RecapLink',
  component: RecapLink,
  args: { onOpen: fn() },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RecapLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
