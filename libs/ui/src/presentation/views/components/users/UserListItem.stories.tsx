import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { UserListItem } from './UserListItem';

const meta: Meta<typeof UserListItem> = {
  title: 'Components/Users/UserListItem',
  component: UserListItem,
  args: {
    name: 'Kasir',
    username: 'kasir',
    roleName: 'Cashier',
    onEditMenuPress: fn(),
    onDeactivateMenuPress: fn(),
    onPress: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof UserListItem>;

export const Default: Story = {};

export const CurrentUser: Story = {
  args: { onDeactivateMenuPress: undefined },
};
