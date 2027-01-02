import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { GameCategoryList } from './GameCategoryList';
import { mockGameCategories } from '../../../../../.storybook/mocks/mockData';

const defaultArgs = {
  onRetryButtonPress: fn(),
  onDeleteMenuPress: fn(),
  onEditMenuPress: fn(),
  onItemPress: fn(),
};

const meta: Meta<typeof GameCategoryList> = {
  title: 'Components/GameGameCategories/GameCategoryList',
  component: GameCategoryList,
  args: defaultArgs,
};

export default meta;
type Story = StoryObj<typeof GameCategoryList>;

export const Loaded: Story = {
  args: {
    variant: { type: 'loaded', gameCategories: mockGameCategories },
  },
};

export const Loading: Story = {
  args: {
    variant: { type: 'loading' },
  },
};

export const Empty: Story = {
  args: {
    variant: { type: 'empty' },
  },
};

export const Error: Story = {
  args: {
    variant: { type: 'error' },
  },
};
