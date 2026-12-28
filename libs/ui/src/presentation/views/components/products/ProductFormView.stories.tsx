import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import {
  ProductFormView,
  productCreateFormResolver,
} from './ProductFormView';
import type { ProductForm } from '../../../../domain';
import {
  mockMaterials,
  mockVariants,
} from '../../../../../.storybook/mocks/mockData';
import { MaterialList } from '../materials';

const defaultCategoryOptions = [
  { label: 'Beverages', value: 1 },
  { label: 'Snacks', value: 2 },
  { label: 'Merchandise', value: 3 },
];

const defaultValues: ProductForm = {
  name: '',
  description: '',
  recipe: '',
  categoryId: 1,
  imageUrl: '',
  options: [],
  saleType: 'purchase',
  status: 'published',
  availabilityTracking: 'none',
  materials: [],
};

const meta: Meta<typeof ProductFormView> = {
  title: 'Components/Products/ProductFormView',
  component: ProductFormView,
};

export default meta;
type Story = StoryObj<typeof ProductFormView>;

export const Loaded: Story = {
  args: {
    variant: { type: 'loaded' },
    defaultValues,
    resolver: productCreateFormResolver,
    variants: [],
    onSubmit: fn(),
    categorySelectOptions: defaultCategoryOptions,
    isSubmitDisabled: false,
    isSubmitting: false,
    onVariantCreatePress: fn(),
    onVariantEditMenuPress: fn(),
    onVariantDeleteMenuPress: fn(),
    onVariantPress: fn(),
    MaterialList: (onAddMaterial) => (
      <MaterialList
        currentPage={1}
        itemPerPage={10}
        onPageChange={fn()}
        onRetryButtonPress={fn()}
        onSearchValueChange={fn()}
        searchValue=""
        totalItem={mockMaterials.length}
        variant={{ type: 'loaded', items: mockMaterials }}
        onItemPress={onAddMaterial}
      />
    ),
  },
};

export const Populated: Story = {
  args: {
    ...Loaded.args,
    defaultValues: {
      name: 'Iced Coffee Latte',
      description: 'Refreshing iced coffee with fresh milk',
      recipe:
        '1. Pull a double shot of espresso.\n2. Fill glass with ice.\n3. Pour espresso over ice.\n4. Top with fresh milk, stir gently.',
      categoryId: 1,
      imageUrl: 'https://placehold.jp/120x120.png',
      saleType: 'purchase',
      status: 'published',
      availabilityTracking: 'variant',
      materials: [],
      options: [
        {
          name: 'Temperature',
          values: [{ name: 'Iced' }, { name: 'Hot' }],
          showOnMenuCard: false,
        },
        {
          name: 'Size',
          values: [{ name: 'Regular' }, { name: 'Large' }],
          showOnMenuCard: false,
        },
      ],
    },
    variants: mockVariants,
  },
};

export const OptionsOnMenuCard: Story = {
  args: {
    ...Loaded.args,
    defaultValues: {
      ...defaultValues,
      name: 'Es Kopi Susu',
      imageUrl: 'https://placehold.jp/120x120.png',
      availabilityTracking: 'variant',
      materials: [],
      options: [
        {
          name: 'Flavour',
          values: [
            { name: 'Original' },
            { name: 'Gula Aren' },
            { name: 'Pandan' },
            { name: 'Hazelnut' },
          ],
          showOnMenuCard: true,
        },
        {
          name: 'Temperature',
          values: [{ name: 'Iced' }, { name: 'Hot' }],
          showOnMenuCard: false,
        },
      ],
    },
  },
};

export const OptionsAllHiddenFromMenuCard: Story = {
  args: {
    ...OptionsOnMenuCard.args,
    defaultValues: {
      ...defaultValues,
      name: 'Es Kopi Susu',
      options: [
        {
          name: 'Flavour',
          values: [{ name: 'Original' }, { name: 'Gula Aren' }],
          showOnMenuCard: false,
        },
        {
          name: 'Temperature',
          values: [{ name: 'Iced' }, { name: 'Hot' }],
          showOnMenuCard: false,
        },
      ],
    },
  },
};

export const LongRecipe: Story = {
  args: {
    ...Loaded.args,
    defaultValues: {
      name: 'Signature Cold Brew',
      description: 'Smooth 18-hour steeped cold brew',
      recipe: [
        '## Preparation',
        '',
        '1. Coarse-grind 100g of house blend beans.',
        '2. Steep in 1L filtered water at room temperature for 18 hours.',
        '3. Strain through a paper filter, twice.',
        '4. Store concentrate refrigerated, use within 5 days.',
        '',
        '## Service',
        '',
        '- Pour 120ml concentrate over ice.',
        '- Top with 90ml filtered water.',
        '- **Never** dilute with milk unless the guest asks.',
      ].join('\n'),
      categoryId: 1,
      imageUrl: 'https://placehold.jp/120x120.png',
      saleType: 'purchase',
      status: 'published',
      availabilityTracking: 'none',
      materials: [],
      options: [],
    },
  },
};

export const TrackedByProduct: Story = {
  args: {
    ...Loaded.args,
    defaultValues: {
      ...defaultValues,
      name: 'Soft Cookies',
      availabilityTracking: 'product',
      materials: [],
    },
  },
};

export const TrackedByVariant: Story = {
  args: {
    ...Loaded.args,
    defaultValues: {
      ...defaultValues,
      name: 'Es Kopi Susu',
      availabilityTracking: 'variant',
      materials: [],
    },
    variants: mockVariants,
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

export const WithSharedMaterials: Story = {
  args: {
    ...Loaded.args,
    defaultValues: {
      ...defaultValues,
      name: 'Es Kopi Susu',
      materials: mockMaterials.slice(0, 2).map((material, index) => ({
        id: index + 1,
        materialId: material.id,
        amount: (index + 1) * 10,
        material,
      })),
    },
  },
};
