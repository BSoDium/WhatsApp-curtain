import type { Meta, StoryObj } from '@storybook/react-vite';
import { StrikeSummary } from './StrikeSummary';

const STRIKE = { id: 1, tally: { count: 2, limit: 3 }, messages: 3, blocked: false, undone: false };

const meta = {
  title: 'Components/StrikeSummary',
  component: StrikeSummary,
  args: { strike: STRIKE, contactName: 'Alice Moreau' },
} satisfies Meta<typeof StrikeSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SharedByMessages: Story = {};

export const LedToABlock: Story = { args: { strike: { ...STRIKE, tally: { count: 3, limit: 3 }, messages: 1, blocked: true } } };

export const NoLimit: Story = { args: { strike: { ...STRIKE, tally: { count: 4, limit: null } } } };

// Older than the record of where the contact stood.
export const Unnumbered: Story = { args: { strike: { ...STRIKE, tally: null } } };

export const Undone: Story = { args: { strike: { ...STRIKE, undone: true } } };
