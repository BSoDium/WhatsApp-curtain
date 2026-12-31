import { fn } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FIXTURE_AUDIT_LOG, FIXTURE_AUDIT_LOG_STRIKES, FIXTURE_CONTACTS } from '@/lib/fixtures';
import { MessageExplorer } from './MessageExplorer';

const meta = {
  title: 'Components/MessageExplorer',
  component: MessageExplorer,
  args: {
    contacts: FIXTURE_CONTACTS,
    contactId: '',
    onContactIdChange: fn(),
    action: '',
    onActionChange: fn(),
    searchInput: '',
    onSearchInputChange: fn(),
    onLoadMore: fn(),
    onGiveFeedback: async () => {},
    onRemoveFeedback: async () => {},
  },
} satisfies Meta<typeof MessageExplorer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    entries: FIXTURE_AUDIT_LOG,
    loading: false,
    loadingMore: false,
    hasMore: true,
  },
};

export const NoResults: Story = {
  args: {
    entries: [],
    loading: false,
    loadingMore: false,
    hasMore: false,
  },
};

export const Loading: Story = {
  args: {
    entries: [],
    loading: true,
    loadingMore: false,
    hasMore: false,
  },
};

export const LoadingMore: Story = {
  args: {
    entries: FIXTURE_AUDIT_LOG,
    loading: false,
    loadingMore: true,
    hasMore: true,
  },
};

const [PASSED, BLOCK_WARNING, BLOCK_REMOVED, SHARED_REMOVED] = FIXTURE_AUDIT_LOG_STRIKES;
const LONG_NAME = 'Maximiliane Konstantinopolsky-Featherstonehaugh (Leboncoin)';
const LONG_MESSAGE = 'You owe me an answer and I will keep writing until I get one, whatever you do. '.repeat(4);

// A strike first and last, two in a row, one taken back, one of which the filters leave a single row, and a long name with several numbers.
export const StrikeEdgeCases: Story = {
  args: {
    entries: [
      { ...BLOCK_WARNING, contactName: LONG_NAME, chatId: '33639980052@s.whatsapp.net' },
      { ...BLOCK_REMOVED, contactName: LONG_NAME, chatId: '33639980050@s.whatsapp.net', message: LONG_MESSAGE },
      { ...SHARED_REMOVED, message: LONG_MESSAGE },
      PASSED,
      { ...SHARED_REMOVED, id: 2, strike: { id: 2, tally: { count: 12, limit: null }, messages: 1, blocked: false, undone: false } },
      { ...SHARED_REMOVED, id: 1, strike: { id: 1, tally: { count: 1, limit: 3 }, messages: 1, blocked: false, undone: true } },
    ],
    loading: false,
    loadingMore: false,
    hasMore: false,
  },
};
