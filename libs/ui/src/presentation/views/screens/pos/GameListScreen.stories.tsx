import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { GameListScreen } from './GameListScreen';
import { mockGames } from '../../../../../.storybook/mocks/mockData';

const defaultArgs = {
  onLogoutPress: fn(),
  onDeleteMenuPress: fn(),
  onEditMenuPress: fn(),
  onItemPress: fn(),
  onRetryButtonPress: fn(),
  searchValue: '',
  onSearchValueChange: fn(),
  currentPage: 1,
  onPageChange: fn(),
  totalItem: 2,
  itemPerPage: 10,
  isDeleteModalOpen: false,
  isDeleteButtonDisabled: false,
  onDeleteCancel: fn(),
  onDeleteConfirm: fn(),
};

const meta: Meta<typeof GameListScreen> = {
  title: 'Screens/POS/GameListScreen',
  component: GameListScreen,
  parameters: { layout: 'fullscreen' },
  args: defaultArgs,
};

export default meta;
type Story = StoryObj<typeof GameListScreen>;

export const Loaded: Story = {
  args: { variant: { type: 'loaded', items: mockGames } },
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
    variant: { type: 'loaded', items: mockGames },
    isDeleteModalOpen: true,
  },
};
