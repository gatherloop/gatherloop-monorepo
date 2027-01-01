import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { UserList } from './UserList';
import { mockUsers } from '../../../../../.storybook/mocks/mockData';

const meta: Meta<typeof UserList> = {
  title: 'Components/Users/UserList',
  component: UserList,
  args: {
    onRetryButtonPress: fn(),
    onEditMenuPress: fn(),
    onDeactivateMenuPress: fn(),
    currentUserId: 1,
    onEmptyActionPress: fn(),
    onItemPress: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof UserList>;

export const Loaded: Story = {
  args: {
    variant: { type: 'loaded', items: mockUsers },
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
