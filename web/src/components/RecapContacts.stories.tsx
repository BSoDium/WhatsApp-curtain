import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { FIXTURE_CONTACTS, FIXTURE_RECAP } from '@/lib/fixtures';
import { RecapContacts } from './RecapContacts';

const meta = {
  title: 'Components/RecapContacts',
  component: RecapContacts,
  args: { senders: FIXTURE_RECAP.contacts, contacts: FIXTURE_CONTACTS, onViewHistory: fn() },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RecapContacts>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FewSenders: Story = {};

export const ManySenders: Story = { args: { senders: Array.from({ length: 8 }, (_, index) => ({ id: `contact-${index}`, name: `Contact ${index + 1}`, count: 9 - index })) } };
