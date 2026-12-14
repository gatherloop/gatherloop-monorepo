import type { Meta, StoryObj } from '@storybook/react';
import { MenuOptionSummary } from './MenuOptionSummary';

const meta: Meta<typeof MenuOptionSummary> = {
  title: 'Components/Menu/MenuOptionSummary',
  component: MenuOptionSummary,
};

export default meta;
type Story = StoryObj<typeof MenuOptionSummary>;

const flavour = {
  name: 'Flavour',
  values: [{ name: 'Original' }, { name: 'Gula Aren' }, { name: 'Pandan' }],
  showOnMenuCard: true,
};

const size = {
  name: 'Size',
  values: [{ name: 'Regular' }, { name: 'Large' }],
  showOnMenuCard: true,
};

const temperature = {
  name: 'Temperature',
  values: [{ name: 'Iced' }, { name: 'Hot' }],
  showOnMenuCard: false,
};

export const SingleOption: Story = {
  args: { options: [flavour, temperature] },
};

export const TwoOptions: Story = {
  args: { options: [flavour, size, temperature] },
};

export const Highlighted: Story = {
  args: { options: [flavour, size], highlightedValueNames: ['Gula Aren'] },
};

export const Overflow: Story = {
  args: {
    options: [
      {
        name: 'Flavour',
        values: [
          'Original',
          'Gula Aren',
          'Pandan',
          'Hazelnut',
          'Caramel',
          'Vanilla',
          'Rum',
          'Butterscotch',
        ].map((name) => ({ name })),
        showOnMenuCard: true,
      },
    ],
  },
};

export const NothingShown: Story = {
  args: { options: [temperature] },
};
