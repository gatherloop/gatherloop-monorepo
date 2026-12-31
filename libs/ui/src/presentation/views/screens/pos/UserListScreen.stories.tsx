import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { UserListScreen } from './UserListScreen';
import { mockUsers } from '../../../../../.storybook/mocks/mockData';

const defaultArgs = {
  onLogoutPress: fn(),
  onDeactivateMenuPress: fn(),
  onEditMenuPress: fn(),
  onItemPress: fn(),
  onEmptyActionPress: fn(),
  currentProfile: null,
  onRetryButtonPress: fn(),
  isDeactivateModalOpen: false,
  deactivatedUserName: 'Kasir',
  currentUserId: 1,
  isDeactivateButtonDisabled: false,
  onDeactivateCancel: fn(),
  onDeactivateConfirm: fn(),
};

const meta: Meta<typeof UserListScreen> = {
  title: 'Screens/POS/UserListScreen',
  component: UserListScreen,
  parameters: { layout: 'fullscreen' },
  args: defaultArgs,
};

export default meta;
type Story = StoryObj<typeof UserListScreen>;

export const Loaded: Story = {
  args: { variant: { type: 'loaded', items: mockUsers } },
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

export const DeactivateModalOpen: Story = {
  args: {
    variant: { type: 'loaded', items: mockUsers },
    isDeactivateModalOpen: true,
  },
};
