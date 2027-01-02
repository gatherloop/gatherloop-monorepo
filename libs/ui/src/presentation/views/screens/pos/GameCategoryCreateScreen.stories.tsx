import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { GameCategoryCreateScreen } from './GameCategoryCreateScreen';

const meta: Meta<typeof GameCategoryCreateScreen> = {
  title: 'Screens/POS/GameCategoryCreateScreen',
  component: GameCategoryCreateScreen,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof GameCategoryCreateScreen>;

export const Default: Story = {
  args: {
    defaultValues: { name: '' },
    onSubmit: fn(),
    isSubmitDisabled: false,
    isSubmitting: false,
    onLogoutPress: fn(),
    variant: { type: 'loaded' },
  },
};

export const Loading: Story = {
  args: {
    ...Default.args,
    isSubmitDisabled: true,
    variant: { type: 'loading' },
  },
};
