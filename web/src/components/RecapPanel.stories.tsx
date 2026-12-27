import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { FIXTURE_CONTACTS, FIXTURE_RECAP, FIXTURE_RECAP_QUIET } from '@/lib/fixtures';
import { withMockApi } from '../../.storybook/withMockApi';
import { RecapPanel } from './RecapPanel';

const meta = {
  title: 'Components/RecapPanel',
  component: RecapPanel,
  args: { isDesktop: false, week: null, onWeekChange: fn(), contacts: FIXTURE_CONTACTS, onViewHistory: fn(), onViewAll: fn() },
} satisfies Meta<typeof RecapPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Week: Story = { decorators: [withMockApi([{ match: '/api/recap', body: FIXTURE_RECAP }])] };

export const QuietWeek: Story = { decorators: [withMockApi([{ match: '/api/recap', body: FIXTURE_RECAP_QUIET }])] };

export const Loading: Story = { decorators: [withMockApi([{ match: '/api/recap', body: FIXTURE_RECAP, delayMs: 600_000 }])] };

export const LoadError: Story = { decorators: [withMockApi([{ match: '/api/recap', status: 500, body: { error: 'internal error' } }])] };
