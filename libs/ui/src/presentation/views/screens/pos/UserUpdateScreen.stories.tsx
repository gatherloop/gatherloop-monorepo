import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { UserUpdateScreen } from './UserUpdateScreen';

const meta: Meta<typeof UserUpdateScreen> = {
  title: 'Screens/POS/UserUpdateScreen',
  component: UserUpdateScreen,
  parameters: { layout: 'fullscreen' },
  args: {
    onLogoutPress: fn(),
    currentProfile: null,
    userForm: {
      variant: { type: 'loaded' },
      defaultValues: { name: 'Kasir', username: 'kasir', roleId: 2 },
      roleSelectOptions: [
        { label: 'Super Admin', value: 1 },
        { label: 'Cashier', value: 2 },
      ],
      onSubmit: fn(),
      isSubmitDisabled: false,
      isSubmitting: false,
    },
    passwordForm: {
      defaultValues: { password: '' },
      onSubmit: fn(),
      isSubmitDisabled: false,
      isSubmitting: false,
    },
  },
};

export default meta;
type Story = StoryObj<typeof UserUpdateScreen>;

export const Default: Story = {};
