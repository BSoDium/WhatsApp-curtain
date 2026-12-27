import type { Meta, StoryObj } from '@storybook/react-vite';
import { FieldInput } from './FieldInput';
import { GlassSelect } from './GlassSelect';

const meta = {
  title: 'Components/FieldInput',
  component: FieldInput,
  args: { 'aria-label': 'Name', defaultValue: 'Camille', className: 'w-56' },
  decorators: [(Story) => <div className="flex w-fit gap-2 rounded-2xl bg-group p-4">{Story()}</div>],
} satisfies Meta<typeof FieldInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Invalid: Story = { args: { 'aria-invalid': true } };

export const Disabled: Story = { args: { disabled: true } };

export const BesideASelect: Story = {
  args: { 'aria-label': 'Amount', defaultValue: '24', className: 'w-18 tabular-nums' },
  render: (args) => (
    <>
      <FieldInput {...args} />
      <GlassSelect label="Unit" value="hours" options={[{ value: 'minutes', label: 'minutes' }, { value: 'hours', label: 'hours' }]} className="w-27" onValueChange={() => undefined} />
    </>
  ),
};
