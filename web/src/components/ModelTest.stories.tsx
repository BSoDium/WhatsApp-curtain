import type { Meta, StoryObj } from '@storybook/react-vite';
import { ModelTestButton, ModelTestNote } from './ModelTest';

const meta = {
  title: 'Components/ModelTest',
  component: ModelTestButton,
  args: { status: { messages: 10, test: null }, error: null, start: () => {}, stop: () => {}, modelCount: 3 },
  render: (args) => (
    <div className="max-w-md rounded-2xl bg-group px-4 py-3.5">
      <ModelTestButton {...args} />
      <ModelTestNote {...args} />
    </div>
  ),
} satisfies Meta<typeof ModelTestButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const OneModel: Story = { args: { modelCount: 1 } };
export const Running: Story = { args: { status: { messages: 10, test: { running: true, results: [] } } } };
export const Finished: Story = { args: { status: { messages: 10, test: { running: false, results: [] } } } };
export const NotStarted: Story = { args: { error: 'The test did not start. Another model test is still running.' } };
