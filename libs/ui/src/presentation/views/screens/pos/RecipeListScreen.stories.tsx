import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { RecipeListScreen } from './RecipeListScreen';
import { mockVariants } from '../../../../../.storybook/mocks/mockData';

const meta: Meta<typeof RecipeListScreen> = {
  title: 'Screens/POS/RecipeListScreen',
  component: RecipeListScreen,
  parameters: { layout: 'fullscreen' },
  args: {
    onLogoutPress: fn(),
    onItemPress: fn(),
    onRetryButtonPress: fn(),
    searchValue: '',
    onSearchValueChange: fn(),
    currentPage: 1,
    onPageChange: fn(),
    totalItem: mockVariants.length,
    itemPerPage: 10,
  },
};

export default meta;
type Story = StoryObj<typeof RecipeListScreen>;

export const Loaded: Story = {
  args: { variant: { type: 'loaded', items: mockVariants } },
};

export const Searching: Story = {
  args: {
    variant: { type: 'loaded', items: mockVariants.slice(0, 1) },
    searchValue: 'latte',
    totalItem: 1,
    isRevalidating: true,
  },
};

export const Loading: Story = {
  args: { variant: { type: 'loading' } },
};

export const Empty: Story = {
  args: { variant: { type: 'empty' }, searchValue: 'matcha', totalItem: 0 },
};

export const Error: Story = {
  args: { variant: { type: 'error' } },
};
