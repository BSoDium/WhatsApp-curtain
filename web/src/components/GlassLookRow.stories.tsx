import { useState } from 'react';
import { fn } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GlassLookRow } from './GlassLookRow';

const meta = {
  title: 'Components/GlassLookRow',
  component: GlassLookRow,
  args: { look: 'glass', recommended: 'glass', reason: 'fast', testing: false, onChoose: fn(), onTest: fn() },
  decorators: [
    (Story) => (
      <div className="max-w-xl rounded-2xl bg-group px-4">
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [look, setLook] = useState(args.look);
    return <GlassLookRow {...args} look={look} onChoose={setLook} />;
  },
} satisfies Meta<typeof GlassLookRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FastDevice: Story = {};

export const SlowDevice: Story = { args: { look: 'solid', recommended: 'solid', reason: 'slow' } };

export const GlassOnASlowDevice: Story = { args: { recommended: 'solid', reason: 'slow' } };

export const LessTransparency: Story = { args: { look: 'solid', recommended: 'solid', reason: 'transparency' } };

export const FirstTest: Story = { args: { reason: 'untested', testing: true } };
