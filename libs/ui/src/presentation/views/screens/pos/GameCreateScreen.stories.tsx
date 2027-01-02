import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { GameCreateScreen } from './GameCreateScreen';
import {
  mockGameCategories,
  mockGameForm,
} from '../../../../../.storybook/mocks/mockData';

const meta: Meta<typeof GameCreateScreen> = {
  title: 'Screens/POS/GameCreateScreen',
  component: GameCreateScreen,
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
type Story = StoryObj<typeof GameCreateScreen>;

export const Default: Story = {};

export const Loading: Story = {
  args: { variant: { type: 'loading' }, isSubmitDisabled: true },
};
