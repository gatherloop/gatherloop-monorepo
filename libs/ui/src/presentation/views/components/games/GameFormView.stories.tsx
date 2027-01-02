import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { GameFormView } from './GameFormView';
import {
  mockGameCategories,
  mockGameForm,
} from '../../../../../.storybook/mocks/mockData';

const meta: Meta<typeof GameFormView> = {
  title: 'Components/Games/GameFormView',
  component: GameFormView,
  args: {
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
type Story = StoryObj<typeof GameFormView>;

export const Default: Story = {};

export const Loading: Story = {
  args: { variant: { type: 'loading' }, isSubmitDisabled: true },
};

export const NoCategories: Story = {
  args: { categorySelectOptions: [] },
};

export const Rejected: Story = {
  args: { serverError: 'Game category does not exist' },
};
