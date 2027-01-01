import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { Sidebar } from './Sidebar';
import { UserInfoProvider } from '../UserInfo';

const meta: Meta<typeof Sidebar> = {
  title: 'Components/Base/Sidebar',
  component: Sidebar,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    onLogoutPress: fn(),
    currentProfile: {
      id: 1,
      username: 'admin',
      name: 'Admin',
      createdAt: '2024-03-20T00:00:00.000Z',
    },
  },
};

export default meta;
type Story = StoryObj<typeof Sidebar>;

export const Default: Story = {};

export const WithLogoutHandler: Story = {
  args: {
    onLogoutPress: fn(),
  },
};

export const RestrictedRole: Story = {
  decorators: [
    (Story) => (
      <UserInfoProvider
        userInfo={{
          id: 2,
          username: 'kasir',
          name: 'Kasir',
          role: { id: 2, name: 'Cashier', isSuperAdmin: false },
          permissions: ['transaction.view', 'rental.view'],
        }}
      >
        <Story />
      </UserInfoProvider>
    ),
  ],
};
