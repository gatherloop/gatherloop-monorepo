import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { ProfileFormView } from './ProfileFormView';

const meta: Meta<typeof ProfileFormView> = {
  title: 'Components/Profile/ProfileFormView',
  component: ProfileFormView,
};

export default meta;
type Story = StoryObj<typeof ProfileFormView>;

export const Loaded: Story = {
  args: {
    variant: { type: 'loaded' },
    defaultValues: { username: 'admin', name: 'Admin' },
    onSubmit: fn(),
    isSubmitDisabled: false,
    isSubmitting: false,
  },
};

export const Loading: Story = {
  args: {
    ...Loaded.args,
    variant: { type: 'loading' },
    isSubmitDisabled: true,
  },
};

export const Error: Story = {
  args: {
    ...Loaded.args,
    variant: { type: 'error', onRetryButtonPress: fn() },
    isSubmitDisabled: true,
  },
};

export const Submitting: Story = {
  args: {
    ...Loaded.args,
    isSubmitDisabled: true,
    isSubmitting: true,
  },
};

export const ServerError: Story = {
  args: {
    ...Loaded.args,
    serverError: 'Failed to save. The username may already be taken.',
  },
};
