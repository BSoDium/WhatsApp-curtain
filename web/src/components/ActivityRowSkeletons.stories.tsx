import type { Meta, StoryObj } from '@storybook/react-vite';
import { Table, TableBody } from '@/components/ui/table';
import { ACTIVITY_TABLE } from '@/lib/activityLayout';
import { ActivityRowSkeletons } from './ActivityRowSkeletons';

const meta = {
  title: 'Components/ActivityRowSkeletons',
  component: ActivityRowSkeletons,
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
} satisfies Meta<typeof ActivityRowSkeletons>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
