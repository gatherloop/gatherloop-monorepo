import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { GameList } from './GameList';
import { mockGames } from '../../../../../.storybook/mocks/mockData';

const defaultArgs = {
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
};

const meta: Meta<typeof GameList> = {
  title: 'Components/Games/GameList',
  component: GameList,
  args: defaultArgs,
};

export default meta;
type Story = StoryObj<typeof GameList>;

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
