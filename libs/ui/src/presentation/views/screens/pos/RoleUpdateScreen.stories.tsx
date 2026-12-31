import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { RoleUpdateScreen } from './RoleUpdateScreen';
import { mockRoles } from '../../../../../.storybook/mocks/mockData';

const meta: Meta<typeof RoleUpdateScreen> = {
  title: 'Screens/POS/RoleUpdateScreen',
  component: RoleUpdateScreen,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof RoleUpdateScreen>;

export const Default: Story = {
  args: {
    defaultValues: mockRoles[1],
    onSubmit: fn(),
    isSubmitDisabled: false,
    isSubmitting: false,
    onLogoutPress: fn(),
    variant: { type: 'loaded' },
  },
};

export const Loading: Story = {
  args: {
    ...Default.args,
    defaultValues: { name: '', permissions: [] },
    isSubmitDisabled: true,
    variant: { type: 'loading' },
  },
};

export const Locked: Story = {
  args: { ...Default.args, variant: { type: 'locked' } },
};
