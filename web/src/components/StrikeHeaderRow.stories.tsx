import type { Meta, StoryObj } from '@storybook/react-vite';
import { Table, TableBody } from '@/components/ui/table';
import { StrikeHeaderRow } from './StrikeHeaderRow';

const meta = {
  title: 'Components/StrikeHeaderRow',
  component: StrikeHeaderRow,
  args: { strike: { id: 1, tally: { count: 2, limit: 3 }, messages: 3, blocked: false, undone: false } },
  decorators: [
    (Story) => (
      <div className="@container rounded-2xl bg-group pb-3">
        <Table className="table-fixed">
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
