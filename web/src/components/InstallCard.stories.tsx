import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { InstallCard } from './InstallCard';

const meta = {
  title: 'Components/InstallCard',
  component: InstallCard,
  args: { open: true, device: 'android', onInstall: fn(), onClose: fn() },
} satisfies Meta<typeof InstallCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Android: Story = {
  play: async ({ args }) => {
    const card = await within(document.body).findByRole('dialog', { name: 'Install Curtain' });
    await userEvent.click(within(card).getByRole('button', { name: 'Install' }));
    await expect(args.onInstall).toHaveBeenCalledOnce();
  },
};

export const IPhone: Story = { args: { device: 'iphone' } };

export const Desktop: Story = { args: { device: 'desktop' } };

export const EscapeCloses: Story = {
  play: async ({ args }) => {
    await within(document.body).findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(args.onClose).toHaveBeenCalledOnce());
  },
};
