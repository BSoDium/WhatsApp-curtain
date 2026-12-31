import type { Meta, StoryObj } from '@storybook/react-vite';
import type { MessageStrike } from '@/lib/types';
import { StrikeBadge } from './StrikeBadge';

const STRIKE: MessageStrike = { id: 1, tally: { count: 2, limit: 3 }, messages: 3, blocked: false, undone: false };
const STATES: Record<string, MessageStrike> = {
  First: { ...STRIKE, tally: { count: 1, limit: 3 } },
  Second: STRIKE,
  'Two digits': { ...STRIKE, tally: { count: 12, limit: null } },
  Unnumbered: { ...STRIKE, tally: null },
  'Led to a block': { ...STRIKE, tally: { count: 3, limit: 3 }, blocked: true },
  'Taken back': { ...STRIKE, undone: true },
};

const meta = {
  title: 'Components/StrikeBadge',
  component: StrikeBadge,
  args: { strike: STRIKE },
  decorators: [
    (Story) => (
      <div className="w-fit rounded-2xl bg-group p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StrikeBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const States: Story = {
  render: () => (
    <div className="flex">
      {Object.entries(STATES).map(([label, strike]) => (
        <figure key={label} className="flex w-20 flex-col items-center gap-2 text-center">
          <StrikeBadge strike={strike} />
          <figcaption className="text-xs text-group-muted-foreground">{label}</figcaption>
        </figure>
      ))}
    </div>
  ),
};
