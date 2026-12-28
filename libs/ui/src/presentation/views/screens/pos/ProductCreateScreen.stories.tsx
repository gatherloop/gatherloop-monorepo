import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { ProductCreateScreen } from './ProductCreateScreen';
import type { ProductForm } from '../../../../domain';
import {
  mockCategories,
  mockMaterials,
  mockVariants,
} from '../../../../../.storybook/mocks/mockData';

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

const categorySelectOptions = mockCategories.map((c) => ({ label: c.name, value: c.id }));

const meta: Meta<typeof ProductCreateScreen> = {
  title: 'Screens/POS/ProductCreateScreen',
  component: ProductCreateScreen,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof ProductCreateScreen>;

export const Default: Story = {
  args: {
    defaultValues,
    onSubmit: fn(),
    isSubmitDisabled: false,
    isSubmitting: false,
    variant: { type: 'loaded' },
    categorySelectOptions,
    variants: mockVariants,
    onLogoutPress: fn(),
    materialList: {
      currentPage: 1,
      itemPerPage: 10,
      onPageChange: fn(),
      onRetryButtonPress: fn(),
      onSearchValueChange: fn(),
      searchValue: '',
      totalItem: mockMaterials.length,
      variant: { type: 'loaded', items: mockMaterials },
    },
  },
};

export const Loading: Story = {
  args: {
    ...Default.args,
    isSubmitDisabled: true,
    variant: { type: 'loading' },
    categorySelectOptions: [],
    variants: [],
  },
};
