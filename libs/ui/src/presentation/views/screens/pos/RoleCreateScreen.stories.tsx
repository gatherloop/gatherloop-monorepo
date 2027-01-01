import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { RoleCreateScreen } from './RoleCreateScreen';

const meta: Meta<typeof RoleCreateScreen> = {
  title: 'Screens/POS/RoleCreateScreen',
  component: RoleCreateScreen,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof RoleCreateScreen>;

export const Default: Story = {
  args: {
    defaultValues: { name: '', permissions: [] },
    onSubmit: fn(),
    isSubmitDisabled: false,
    isSubmitting: false,
    onLogoutPress: fn(),
  },
};
