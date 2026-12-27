import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { setInstallOffer } from '@/lib/installOffer';
import { InstallSuggestion } from './InstallSuggestion';

const QUIET_WAIT_MS = 5000;

const meta = {
  title: 'Components/InstallSuggestion',
  component: InstallSuggestion,
  args: { calm: true },
  beforeEach: () => {
    setInstallOffer({ device: 'android', install: async () => {} });
    return () => setInstallOffer(null);
  },
} satisfies Meta<typeof InstallSuggestion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OpensOnceQuiet: Story = {
  play: async () => {
    await expect(await within(document.body).findByRole('dialog', {}, { timeout: QUIET_WAIT_MS })).toBeVisible();
  },
};

export const WaitsWhileBusy: Story = { args: { calm: false } };
