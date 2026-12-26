import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChoiceCards } from './ChoiceCards';

const meta = {
  title: 'Components/ChoiceCards',
  component: ChoiceCards,
  args: {
    label: 'Speed',
    value: 'quick',
    recommended: 'quick',
    choices: [
      { id: 'quick', title: 'Quick', description: 'Answers within a second.' },
      { id: 'thorough', title: 'Thorough', description: 'Takes longer, and misses less.' },
    ],
    onValueChange: () => undefined,
  },
  decorators: [
    (Story) => (
      <div className="max-w-xl rounded-2xl bg-group p-4">
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <ChoiceCards {...args} value={value} onValueChange={setValue} />;
  },
} satisfies Meta<typeof ChoiceCards>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NothingRecommended: Story = { args: { recommended: undefined } };
