import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { GameCategoryFormView } from './GameCategoryFormView';

const meta: Meta<typeof GameCategoryFormView> = {
  title: 'Components/GameGameCategories/GameCategoryFormView',
  component: GameCategoryFormView,
};

export default meta;
type Story = StoryObj<typeof GameCategoryFormView>;

export const Loaded: Story = {
  args: {
    variant: { type: 'loaded' },
    defaultValues: { name: '' },
    onSubmit: fn(),
    isSubmitDisabled: false,
    isSubmitting: false,
  },
};

export const Populated: Story = {
  args: {
    ...Loaded.args,
    defaultValues: { name: 'Adu Strategi' },
  },
};

export const Loading: Story = {
  args: {
    ...Loaded.args,
    variant: { type: 'loading' },
    isSubmitDisabled: true,
  },
};

export const Error: Story = {
  args: {
    ...Loaded.args,
    variant: { type: 'error', onRetryButtonPress: fn() },
    isSubmitDisabled: true,
  },
};

export const SubmitDisabled: Story = {
  args: {
    ...Loaded.args,
    isSubmitDisabled: true,
  },
};

export const Submitting: Story = {
  args: {
    ...Loaded.args,
    isSubmitDisabled: true,
    isSubmitting: true,
  },
};
