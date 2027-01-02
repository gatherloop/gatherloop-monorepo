import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { GameListItem } from './GameListItem';
import { mockGames } from '../../../../../.storybook/mocks/mockData';

const meta: Meta<typeof GameListItem> = {
  title: 'Components/Games/GameListItem',
  component: GameListItem,
  args: {
    game: mockGames[0],
    onEditMenuPress: fn(),
    onDeleteMenuPress: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof GameListItem>;

export const WithCover: Story = {};

export const WithoutCover: Story = {
  args: { game: mockGames[1] },
};
