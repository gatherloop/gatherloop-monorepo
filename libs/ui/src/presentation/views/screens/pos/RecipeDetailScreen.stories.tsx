import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { RecipeDetailScreen } from './RecipeDetailScreen';
import { mockMaterials } from '../../../../../.storybook/mocks/mockData';

const [coffeeBean, freshMilk, cleaningEquipment] = mockMaterials;

const loaded = {
  type: 'loaded' as const,
  productName: 'Iced Coffee Latte',
  variantName: 'Iced Coffee Latte - Large',
  optionValues: ['Iced', 'Large'],
  materials: [
    {
      materialId: coffeeBean.id,
      amount: 0.018,
      material: coffeeBean,
      source: 'product' as const,
    },
    {
      materialId: freshMilk.id,
      amount: 0.25,
      material: freshMilk,
      source: 'override' as const,
    },
    {
      materialId: cleaningEquipment.id,
      amount: 1,
      material: cleaningEquipment,
      source: 'variant' as const,
    },
  ],
  productRecipe:
    '1. Pull a double shot.\n2. Fill the cup with ice.\n3. Pour the milk, then the espresso.',
  variantRecipe: '- Use the 16oz cup.\n- Add one more scoop of ice.',
};

const meta: Meta<typeof RecipeDetailScreen> = {
  title: 'Screens/POS/RecipeDetailScreen',
  component: RecipeDetailScreen,
  parameters: { layout: 'fullscreen' },
  args: {
    onLogoutPress: fn(),
    onRetryButtonPress: fn(),
    variant: loaded,
  },
};

export default meta;
type Story = StoryObj<typeof RecipeDetailScreen>;

export const WithOverride: Story = {};

export const InheritedOnly: Story = {
  args: {
    variant: {
      ...loaded,
      variantName: 'Iced Coffee Latte - Regular',
      optionValues: ['Iced', 'Regular'],
      materials: loaded.materials
        .filter(({ source }) => source !== 'variant')
        .map((material) => ({
          ...material,
          amount: material.source === 'override' ? 0.15 : material.amount,
          source: 'product' as const,
        })),
      variantRecipe: '',
    },
  },
};

export const NoRecipeText: Story = {
  args: {
    variant: { ...loaded, productRecipe: '', variantRecipe: '' },
  },
};

export const NoMaterials: Story = {
  args: {
    variant: { ...loaded, materials: [] },
  },
};

export const Loading: Story = {
  args: { variant: { type: 'loading' } },
};

export const Error: Story = {
  args: { variant: { type: 'error' } },
};
