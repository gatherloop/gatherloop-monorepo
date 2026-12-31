import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { RoleListScreen } from './RoleListScreen';
import { mockRoles } from '../../../../../.storybook/mocks/mockData';

const defaultArgs = {
  onLogoutPress: fn(),
  onDeleteMenuPress: fn(),
  onEditMenuPress: fn(),
  onItemPress: fn(),
  onEmptyActionPress: fn(),
  currentProfile: null,
  onRetryButtonPress: fn(),
  isDeleteModalOpen: false,
  isDeleteButtonDisabled: false,
  onDeleteCancel: fn(),
  onDeleteConfirm: fn(),
};

const meta: Meta<typeof RoleListScreen> = {
  title: 'Screens/POS/RoleListScreen',
  component: RoleListScreen,
  parameters: { layout: 'fullscreen' },
  args: defaultArgs,
};

export default meta;
type Story = StoryObj<typeof RoleListScreen>;

export const Loaded: Story = {
  args: { variant: { type: 'loaded', items: mockRoles } },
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
    variant: { type: 'loaded', items: mockRoles },
    isDeleteModalOpen: true,
  },
};
