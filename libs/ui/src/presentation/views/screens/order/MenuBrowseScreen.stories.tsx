import type { Meta, StoryObj } from '@storybook/react';
import { MenuBrowseScreen } from './MenuBrowseScreen';

const minuman = {
  id: 1,
  name: 'Minuman',
  station: 'BAR' as const,
  createdAt: '2024-03-20T00:00:00.000Z',
};

const makanan = {
  id: 2,
  name: 'Makanan',
  station: 'KITCHEN' as const,
  createdAt: '2024-03-20T00:00:00.000Z',
};

const esKopiSusu = {
  id: 1,
  name: 'Es Kopi Susu',
  description: 'Kopi susu gula aren dengan es',
  category: minuman,
  imageUrl: '',
  saleType: 'purchase' as const,
  status: 'published' as const,
  options: [
    {
      id: 1,
      name: 'Rasa',
      values: [
        { id: 1, name: 'Original' },
        { id: 2, name: 'Gula Aren' },
        { id: 3, name: 'Pandan' },
      ],
      showOnMenuCard: true,
    },
    {
      id: 2,
      name: 'Suhu',
      values: [
        { id: 4, name: 'Dingin' },
        { id: 5, name: 'Panas' },
      ],
      showOnMenuCard: false,
    },
  ],
  createdAt: '2024-03-20T00:00:00.000Z',
  isAvailable: true,
  availabilityTracking: 'none' as const,
  materials: [],
  isSellable: true,
  tags: [],
};

const nasiGoreng = {
  id: 2,
  name: 'Nasi Goreng',
  description: '',
  category: makanan,
  imageUrl: '',
  saleType: 'purchase' as const,
  status: 'published' as const,
  options: [],
  createdAt: '2024-03-21T00:00:00.000Z',
  isAvailable: true,
  availabilityTracking: 'none' as const,
  materials: [],
  isSellable: true,
  tags: [],
};

const meta: Meta<typeof MenuBrowseScreen> = {
  title: 'Screens/Order/MenuBrowseScreen',
  component: MenuBrowseScreen,
  args: {
    searchValue: '',
    onSearchValueChange: () => {
      // Storybook action stand-in
    },
    chipCategories: [minuman, makanan],
    selectedCategoryId: null,
    onSelectCategory: () => {
      // Storybook action stand-in
    },
    chipTags: [],
    selectedTagId: null,
    onSelectTag: () => {
      // Storybook action stand-in
    },
    onRetryButtonPress: () => {
      // Storybook action stand-in
    },
    onItemPress: () => {
      // Storybook action stand-in
    },
    highlightSections: [],
    onHighlightEntryPress: () => {
      // Storybook action stand-in
    },
    startingPriceByProductId: { 1: 18000, 2: 25000 },
    matchedLabelsByProductId: {},
    variantNameById: {},
    itemDetail: null,
  },
};

export default meta;
type Story = StoryObj<typeof MenuBrowseScreen>;

export const Loading: Story = {
  args: { variant: { type: 'loading' } },
};

export const Loaded: Story = {
  args: {
    variant: {
      type: 'loaded',
      groups: [
        { category: minuman, products: [esKopiSusu] },
        { category: makanan, products: [nasiGoreng] },
      ],
    },
  },
};

export const Empty: Story = {
  args: { variant: { type: 'empty' } },
};

export const Error: Story = {
  args: { variant: { type: 'error' } },
};

export const ItemSheetOpen: Story = {
  args: {
    ...Loaded.args,
    itemDetail: {
      isOpen: true,
      onOpenChange: () => {
        // Storybook action stand-in
      },
      variant: {
        type: 'ready',
        product: esKopiSusu,
        price: 18000,
        variantErrorMessage: null,
        isVariantSellable: true,
      },
      selectedOptionValueIds: [],
      onSelectOptionValue: () => {
        // Storybook action stand-in
      },
      optionValueAvailability: {},
      missingOptionNames: [],
      onRetryButtonPress: () => {
        // Storybook action stand-in
      },
    },
  },
};
