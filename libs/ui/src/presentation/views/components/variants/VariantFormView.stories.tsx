import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { YStack, Text } from 'tamagui';
import { VariantFormView } from './VariantFormView';
import type { VariantForm } from '../../../../domain';
import {
  mockProduct,
  mockMaterial,
  mockMaterials,
  mockTags,
} from '../../../../../.storybook/mocks/mockData';

const [coffeeBean, freshMilk] = mockMaterials;
const vanillaSyrup = {
  ...mockMaterial,
  id: 99,
  name: 'Vanilla Syrup',
  price: 120000,
  unit: 'liter',
};

const productWithMaterials = {
  ...mockProduct,
  materials: [
    { id: 1, materialId: coffeeBean.id, amount: 0.018, material: coffeeBean },
    { id: 2, materialId: freshMilk.id, amount: 0.15, material: freshMilk },
  ],
};

const defaultValues: VariantForm = {
  name: '',
  price: 0,
  description: '',
  recipe: '',
  imageUrl: '',
  materials: [],
  productId: 1,
  values: [],
  pricingTiers: [],
  tagIds: [],
};

const meta: Meta<typeof VariantFormView> = {
  title: 'Components/Variants/VariantFormView',
  component: VariantFormView,
};

export default meta;
type Story = StoryObj<typeof VariantFormView>;

export const Loaded: Story = {
  args: {
    variant: { type: 'loaded' },
    defaultValues,
    onSubmit: fn(),
    product: mockProduct,
    tags: mockTags,
    isSubmitDisabled: false,
    isSubmitting: false,
    MaterialList: () => (
      <YStack>
        <Text color="$color">+ Add Material</Text>
      </YStack>
    ),
  },
};

export const Populated: Story = {
  args: {
    ...Loaded.args,
    defaultValues: {
      name: 'Iced Coffee Latte - Iced Regular',
      price: 35000,
      description: 'Iced version, regular size',
      recipe:
        '- Use regular ice, not crushed.\n- Standard 250ml cup.\n- No extra syrup unless requested.',
      imageUrl: 'https://example.com/iced-regular.jpg',
      materials: [{ materialId: 1, amount: 0.015, material: mockMaterial }],
      productId: 1,
      values: [{ optionValueId: 1 }],
      pricingTiers: [],
      tagIds: [2],
    },
  },
};

export const InheritedFromProduct: Story = {
  args: {
    ...Populated.args,
    product: productWithMaterials,
    defaultValues: {
      ...defaultValues,
      name: 'Iced Coffee Latte - Vanilla',
      price: 35000,
      materials: [
        { materialId: vanillaSyrup.id, amount: 0.015, material: vanillaSyrup },
      ],
    },
  },
};

export const OverridesProductMaterial: Story = {
  args: {
    ...InheritedFromProduct.args,
    defaultValues: {
      ...defaultValues,
      name: 'Iced Coffee Latte - Large',
      price: 42000,
      materials: [
        { materialId: freshMilk.id, amount: 0.25, material: freshMilk },
      ],
    },
  },
};

export const Loading: Story = {
  args: {
    ...Loaded.args,
    variant: { type: 'loading' },
    product: null,
    tags: [],
    isSubmitDisabled: true,
    MaterialList: () => null,
  },
};

export const Error: Story = {
  args: {
    ...Loaded.args,
    variant: { type: 'error', onRetryButtonPress: fn() },
    product: null,
    tags: [],
    isSubmitDisabled: true,
    MaterialList: () => null,
  },
};
