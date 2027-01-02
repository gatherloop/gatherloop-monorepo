import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { GameUpdateScreen } from './GameUpdateScreen';
import {
  mockGameCategories,
  mockGameForm,
} from '../../../../../.storybook/mocks/mockData';

const meta: Meta<typeof GameUpdateScreen> = {
  title: 'Screens/POS/GameUpdateScreen',
  component: GameUpdateScreen,
  parameters: { layout: 'fullscreen' },
  args: {
    onLogoutPress: fn(),
    variant: { type: 'loaded' },
    defaultValues: mockGameForm,
    categorySelectOptions: mockGameCategories.map(({ id, name }) => ({
      label: name,
      value: id,
    })),
    onSubmit: fn(),
    isSubmitDisabled: false,
    isSubmitting: false,
  },
};

export default meta;
type Story = StoryObj<typeof GameUpdateScreen>;

export const Default: Story = {};

export const Loading: Story = {
  args: { variant: { type: 'loading' }, isSubmitDisabled: true },
};
