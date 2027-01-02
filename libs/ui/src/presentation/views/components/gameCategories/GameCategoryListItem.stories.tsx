import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { GameCategoryListItem } from './GameCategoryListItem';

const meta: Meta<typeof GameCategoryListItem> = {
  title: 'Components/GameGameCategories/GameCategoryListItem',
  component: GameCategoryListItem,
  args: {
    name: 'Adu Strategi',
    gameCount: 12,
    onEditMenuPress: fn(),
    onDeleteMenuPress: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof GameCategoryListItem>;

export const Default: Story = {};

export const LongName: Story = {
  args: {
    name: 'Adu Reflek, Kecepatan, Keberuntungan dan Kekompakan untuk Keluarga',
  },
};
