import type { Meta, StoryObj } from '@storybook/react-vite';
import { InstallArt } from './InstallArt';

const meta = {
  title: 'Components/InstallArt',
  component: InstallArt,
  decorators: [
    (Story) => (
      <div className="w-96 p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof InstallArt>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
