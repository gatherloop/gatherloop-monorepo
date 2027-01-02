import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { GameCategoryUpdateScreen } from './GameCategoryUpdateScreen';

const meta: Meta<typeof GameCategoryUpdateScreen> = {
  title: 'Screens/POS/GameCategoryUpdateScreen',
  component: GameCategoryUpdateScreen,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof GameCategoryUpdateScreen>;

export const Default: Story = {
  args: {
    defaultValues: { name: 'Adu Strategi' },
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
    defaultValues: { name: '' },
    isSubmitDisabled: true,
    variant: { type: 'loading' },
  },
};
