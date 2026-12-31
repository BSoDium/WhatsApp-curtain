import type { Meta, StoryObj } from '@storybook/react-vite';
import { StrikeBadge } from './StrikeBadge';

const STRIKE = { id: 1, tally: { count: 2, limit: 3 }, messages: 3, blocked: false, undone: false };

const meta = {
  title: 'Components/StrikeBadge',
  component: StrikeBadge,
  args: { strike: STRIKE },
} satisfies Meta<typeof StrikeBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Numbered: Story = {};

export const LedToABlock: Story = { args: { strike: { ...STRIKE, blocked: true } } };

export const Unnumbered: Story = { args: { strike: { ...STRIKE, tally: null } } };

export const Undone: Story = { args: { strike: { ...STRIKE, undone: true } } };
