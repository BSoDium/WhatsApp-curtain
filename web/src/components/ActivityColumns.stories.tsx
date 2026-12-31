import type { Meta, StoryObj } from '@storybook/react-vite';
import { Table } from '@/components/ui/table';
import { ACTIVITY_TABLE } from '@/lib/activityLayout';
import { ActivityColumns } from './ActivityColumns';

const meta = {
  title: 'Components/ActivityColumns',
  component: ActivityColumns,
  decorators: [
    (Story) => (
      <div className="@container w-[70rem]">
        <Table className={ACTIVITY_TABLE}>
          <Story />
        </Table>
      </div>
    ),
  ],
} satisfies Meta<typeof ActivityColumns>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
