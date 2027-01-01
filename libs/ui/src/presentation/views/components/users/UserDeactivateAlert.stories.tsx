import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { UserDeactivateAlert } from './UserDeactivateAlert';

const meta: Meta<typeof UserDeactivateAlert> = {
  title: 'Components/Users/UserDeactivateAlert',
  component: UserDeactivateAlert,
  args: {
    isOpen: true,
    userName: 'Kasir',
    onCancel: fn(),
    onConfirm: fn(),
    isButtonDisabled: false,
  },
};

export default meta;
type Story = StoryObj<typeof UserDeactivateAlert>;

export const Open: Story = {};

export const Disabled: Story = {
  args: {
    isButtonDisabled: true,
  },
};

export const Closed: Story = {
  args: {
    isOpen: false,
  },
};
