import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { RoleListItem } from './RoleListItem';
import { mockRoles } from '../../../../../.storybook/mocks/mockData';

const meta: Meta<typeof RoleListItem> = {
  title: 'Components/Roles/RoleListItem',
  component: RoleListItem,
  args: {
    onEditMenuPress: fn(),
    onDeleteMenuPress: fn(),
    onPress: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof RoleListItem>;

export const Custom: Story = { args: mockRoles[1] };

export const SuperAdmin: Story = { args: mockRoles[0] };
