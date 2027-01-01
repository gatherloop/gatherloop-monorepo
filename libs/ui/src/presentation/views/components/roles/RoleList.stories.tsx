import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { RoleList } from './RoleList';
import { mockRoles } from '../../../../../.storybook/mocks/mockData';

const meta: Meta<typeof RoleList> = {
  title: 'Components/Roles/RoleList',
  component: RoleList,
  args: {
    onRetryButtonPress: fn(),
    onEditMenuPress: fn(),
    onDeleteMenuPress: fn(),
    onEmptyActionPress: fn(),
    onItemPress: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof RoleList>;

export const Loaded: Story = {
  args: {
    variant: { type: 'loaded', items: mockRoles },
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
