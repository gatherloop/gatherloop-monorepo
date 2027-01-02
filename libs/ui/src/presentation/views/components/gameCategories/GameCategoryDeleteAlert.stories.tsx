import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { GameCategoryDeleteAlert } from './GameCategoryDeleteAlert';

const meta: Meta<typeof GameCategoryDeleteAlert> = {
  title: 'Components/GameGameCategories/GameCategoryDeleteAlert',
  component: GameCategoryDeleteAlert,
  args: {
    isOpen: true,
    onCancel: fn(),
    onConfirm: fn(),
    isButtonDisabled: false,
  },
};

export default meta;
type Story = StoryObj<typeof GameCategoryDeleteAlert>;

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
