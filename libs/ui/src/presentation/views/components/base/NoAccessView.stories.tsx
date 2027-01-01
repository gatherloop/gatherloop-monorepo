import type { Meta, StoryObj } from '@storybook/react';
import { NoAccessView } from './NoAccessView';

const meta: Meta<typeof NoAccessView> = {
  title: 'Components/Base/NoAccessView',
  component: NoAccessView,
};

export default meta;
type Story = StoryObj<typeof NoAccessView>;

export const Default: Story = {};
