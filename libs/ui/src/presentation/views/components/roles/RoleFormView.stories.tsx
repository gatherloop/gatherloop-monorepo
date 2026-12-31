import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { RoleFormView } from './RoleFormView';
import { mockRoles } from '../../../../../.storybook/mocks/mockData';

const meta: Meta<typeof RoleFormView> = {
  title: 'Components/Roles/RoleFormView',
  component: RoleFormView,
};

export default meta;
type Story = StoryObj<typeof RoleFormView>;

export const Loaded: Story = {
  args: {
    variant: { type: 'loaded' },
    defaultValues: { name: '', permissions: [] },
    onSubmit: fn(),
    isSubmitDisabled: false,
    isSubmitting: false,
  },
};

export const Populated: Story = {
  args: {
    ...Loaded.args,
    defaultValues: mockRoles[1],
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

export const SubmitDisabled: Story = {
  args: {
    ...Loaded.args,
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
