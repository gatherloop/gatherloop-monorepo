import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { Sidebar } from './Sidebar';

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
