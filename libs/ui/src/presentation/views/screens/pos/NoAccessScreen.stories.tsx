import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { NoAccessScreen } from './NoAccessScreen';

const meta: Meta<typeof NoAccessScreen> = {
  title: 'Screens/POS/NoAccessScreen',
  component: NoAccessScreen,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof NoAccessScreen>;

export const Default: Story = {
  args: {
    onLogoutPress: fn(),
    currentProfile: {
      id: 1,
      username: 'kasir',
      name: 'Kasir',
      createdAt: '2024-03-20T00:00:00.000Z',
    },
  },
};
