import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { GameCategoryListScreen } from './GameCategoryListScreen';
import { mockGameCategories } from '../../../../../.storybook/mocks/mockData';

const defaultArgs = {
  onLogoutPress: fn(),
  onEditMenuPress: fn(),
  onDeleteMenuPress: fn(),
  onItemPress: fn(),
  onRetryButtonPress: fn(),
  isDeleteButtonDisabled: false,
  isDeleteModalOpen: false,
  onDeleteCancel: fn(),
  onDeleteConfirm: fn(),
};

const meta: Meta<typeof GameCategoryListScreen> = {
  title: 'Screens/POS/GameCategoryListScreen',
  component: GameCategoryListScreen,
  parameters: { layout: 'fullscreen' },
  args: defaultArgs,
};

export default meta;
type Story = StoryObj<typeof GameCategoryListScreen>;

export const Loaded: Story = {
  args: { variant: { type: 'loaded', gameCategories: mockGameCategories } },
};

export const Loading: Story = {
  args: { variant: { type: 'loading' } },
};

export const Empty: Story = {
  args: { variant: { type: 'empty' } },
};

export const Error: Story = {
  args: { variant: { type: 'error' } },
};

export const DeleteModalOpen: Story = {
  args: {
    variant: { type: 'loaded', gameCategories: mockGameCategories },
    isDeleteModalOpen: true,
  },
};
