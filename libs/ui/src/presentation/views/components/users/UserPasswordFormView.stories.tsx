import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { UserPasswordFormView } from './UserPasswordFormView';

const meta: Meta<typeof UserPasswordFormView> = {
  title: 'Components/Users/UserPasswordFormView',
  component: UserPasswordFormView,
  args: {
    defaultValues: { password: '' },
    onSubmit: fn(),
    isSubmitDisabled: false,
    isSubmitting: false,
  },
};

export default meta;
type Story = StoryObj<typeof UserPasswordFormView>;

export const Default: Story = {};

export const Submitting: Story = {
  args: { isSubmitting: true, isSubmitDisabled: true },
};
