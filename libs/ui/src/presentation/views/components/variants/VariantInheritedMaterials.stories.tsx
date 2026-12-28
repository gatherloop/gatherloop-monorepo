import type { Meta, StoryObj } from '@storybook/react';
import { VariantInheritedMaterials } from './VariantInheritedMaterials';
import { mockMaterials } from '../../../../../.storybook/mocks/mockData';

const [coffeeBean, freshMilk] = mockMaterials;

const productMaterials = [
  { id: 1, materialId: coffeeBean.id, amount: 0.018, material: coffeeBean },
  { id: 2, materialId: freshMilk.id, amount: 0.15, material: freshMilk },
];

const meta: Meta<typeof VariantInheritedMaterials> = {
  title: 'Components/Variants/VariantInheritedMaterials',
  component: VariantInheritedMaterials,
  args: {
    productMaterials,
    variantMaterials: [],
  },
};

export default meta;
type Story = StoryObj<typeof VariantInheritedMaterials>;

export const Inherited: Story = {};

export const WithOverride: Story = {
  args: {
    variantMaterials: [
      { materialId: freshMilk.id, amount: 0.25, material: freshMilk },
    ],
  },
};

export const NoProductMaterials: Story = {
  args: {
    productMaterials: [],
  },
};
