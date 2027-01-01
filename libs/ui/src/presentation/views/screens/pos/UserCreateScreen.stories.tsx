import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { UserCreateScreen } from './UserCreateScreen';

const meta: Meta<typeof UserCreateScreen> = {
  title: 'Screens/POS/UserCreateScreen',
  component: UserCreateScreen,
  parameters: { layout: 'fullscreen' },
  args: {
    onLogoutPress: fn(),
    currentProfile: null,
    variant: { type: 'loaded' },
    defaultValues: { name: '', username: '', roleId: 0, password: '' },
    roleSelectOptions: [
      { label: 'Super Admin', value: 1 },
      { label: 'Cashier', value: 2 },
    ],
    onSubmit: fn(),
    isSubmitDisabled: false,
    isSubmitting: false,
  },
};

export default meta;
type Story = StoryObj<typeof UserCreateScreen>;

export const Default: Story = {};

export const Loading: Story = { args: { variant: { type: 'loading' } } };

export const Rejected: Story = {
  args: { serverError: 'Username already taken' },
};
