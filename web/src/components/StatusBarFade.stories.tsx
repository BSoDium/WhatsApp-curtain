import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusBarFade } from './StatusBarFade';

const ROWS = Array.from({ length: 8 }, (_, index) => `Contact ${index + 1}`);

const meta = {
  title: 'Components/StatusBarFade',
  component: StatusBarFade,
  globals: { viewport: { value: 'mobile1' } },
  args: { className: 'absolute top-0' },
  decorators: [
    (Story) => (
      <div className="relative h-80 overflow-hidden">
        <ul className="divide-y divide-border rounded-2xl bg-group px-4">
          {ROWS.map((name) => (
            <li key={name} className="py-4">
              {name}
            </li>
          ))}
        </ul>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StatusBarFade>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SolidSystemBar: Story = {};

export const DrawnBehindTheBar: Story = {
  decorators: [
    (Story) => (
      <div className="[--safe-top:38px]">
        <Story />
      </div>
    ),
  ],
};
