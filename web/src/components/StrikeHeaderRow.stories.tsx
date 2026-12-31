import type { Meta, StoryObj } from '@storybook/react-vite';
import { Table, TableBody } from '@/components/ui/table';
import { ACTIVITY_TABLE } from '@/lib/activityLayout';
import { StrikeHeaderRow } from './StrikeHeaderRow';

const meta = {
  title: 'Components/StrikeHeaderRow',
  component: StrikeHeaderRow,
  args: { strike: { id: 1, tally: { count: 2, limit: 3 }, messages: 3, blocked: false, undone: false }, contactName: 'Alice Moreau' },
  decorators: [
    (Story) => (
      <div className="@container">
        <Table className={ACTIVITY_TABLE}>
          <TableBody>
            <Story />
          </TableBody>
        </Table>
      </div>
    ),
  ],
} satisfies Meta<typeof StrikeHeaderRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
