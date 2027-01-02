import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { GameDeleteAlert } from './GameDeleteAlert';

const meta: Meta<typeof GameDeleteAlert> = {
  title: 'Components/GameGameCategories/GameDeleteAlert',
  component: GameDeleteAlert,
  args: {
    isOpen: true,
    onCancel: fn(),
    onConfirm: fn(),
    isButtonDisabled: false,
  },
};

export default meta;
type Story = StoryObj<typeof GameDeleteAlert>;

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
