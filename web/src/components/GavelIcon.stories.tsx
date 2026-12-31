import type { Meta, StoryObj } from '@storybook/react-vite';
import { GavelIcon } from './GavelIcon';

const meta = {
  title: 'Components/GavelIcon',
  component: GavelIcon,
} satisfies Meta<typeof GavelIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
