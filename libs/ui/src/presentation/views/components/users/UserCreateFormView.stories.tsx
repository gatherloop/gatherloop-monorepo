import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { UserCreateFormView } from './UserCreateFormView';

const meta: Meta<typeof UserCreateFormView> = {
  title: 'Components/Users/UserCreateFormView',
  component: UserCreateFormView,
  args: {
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
type Story = StoryObj<typeof UserCreateFormView>;

export const Default: Story = {};

export const Loading: Story = { args: { variant: { type: 'loading' } } };

export const Rejected: Story = {
  args: { serverError: 'Username already taken' },
};
