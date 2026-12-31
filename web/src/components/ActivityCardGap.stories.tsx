import type { Meta, StoryObj } from '@storybook/react-vite';
import { Table, TableBody } from '@/components/ui/table';
import { ACTIVITY_TABLE } from '@/lib/activityLayout';
import { ActivityCardGap } from './ActivityCardGap';
import { ActivityRowSkeletons } from './ActivityRowSkeletons';

const meta = {
  title: 'Components/ActivityCardGap',
  component: ActivityCardGap,
  decorators: [
    (Story) => (
      <div className="@container">
        <Table className={ACTIVITY_TABLE}>
          <TableBody>
            <ActivityRowSkeletons />
            <Story />
            <ActivityRowSkeletons />
          </TableBody>
        </Table>
      </div>
    ),
  ],
} satisfies Meta<typeof ActivityCardGap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
