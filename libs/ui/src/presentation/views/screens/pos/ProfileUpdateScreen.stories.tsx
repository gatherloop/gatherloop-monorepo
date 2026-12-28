import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { ProfileUpdateScreen } from './ProfileUpdateScreen';

const meta: Meta<typeof ProfileUpdateScreen> = {
  title: 'Screens/POS/ProfileUpdateScreen',
  component: ProfileUpdateScreen,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof ProfileUpdateScreen>;

export const Default: Story = {
  args: {
    defaultValues: { username: 'admin', name: 'Admin' },
    onSubmit: fn(),
    isSubmitDisabled: false,
    isSubmitting: false,
    onLogoutPress: fn(),
    currentProfile: {
      id: 1,
      username: 'admin',
      name: 'Admin',
      createdAt: '2024-03-20T00:00:00.000Z',
    },
    variant: { type: 'loaded' },
  },
};

export const Loading: Story = {
  args: {
    ...Default.args,
    defaultValues: { username: '', name: '' },
    isSubmitDisabled: true,
    variant: { type: 'loading' },
  },
};
