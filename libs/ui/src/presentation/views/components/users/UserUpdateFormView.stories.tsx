import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { UserUpdateFormView } from './UserUpdateFormView';

const meta: Meta<typeof UserUpdateFormView> = {
  title: 'Components/Users/UserUpdateFormView',
  component: UserUpdateFormView,
  args: {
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
};

export default meta;
type Story = StoryObj<typeof UserUpdateFormView>;

export const Default: Story = {};

export const Loading: Story = { args: { variant: { type: 'loading' } } };

export const Rejected: Story = {
  args: { serverError: 'Username already taken' },
};
