import type { Meta, StoryObj } from '@storybook/react';
import { ProductMenuCardPreview } from './ProductMenuCardPreview';

const meta: Meta<typeof ProductMenuCardPreview> = {
  title: 'Components/Products/ProductMenuCardPreview',
  component: ProductMenuCardPreview,
};

export default meta;
type Story = StoryObj<typeof ProductMenuCardPreview>;

const flavour = {
  name: 'Flavour',
  values: [{ name: 'Original' }, { name: 'Gula Aren' }, { name: 'Pandan' }],
};

const temperature = {
  name: 'Temperature',
  values: [{ name: 'Iced' }, { name: 'Hot' }],
};

export const OneOptionShown: Story = {
  args: {
    productName: 'Es Kopi Susu',
    options: [
      { ...flavour, showOnMenuCard: true },
      { ...temperature, showOnMenuCard: false },
    ],
  },
};

export const AllOptionsShown: Story = {
  args: {
    productName: 'Es Kopi Susu',
    options: [
      { ...flavour, showOnMenuCard: true },
      { ...temperature, showOnMenuCard: true },
    ],
  },
};

export const NothingShown: Story = {
  args: {
    productName: 'Es Kopi Susu',
    options: [
      { ...flavour, showOnMenuCard: false },
      { ...temperature, showOnMenuCard: false },
    ],
  },
};

export const UnnamedProduct: Story = {
  args: {
    productName: '',
    options: [{ ...flavour, showOnMenuCard: true }],
  },
};
