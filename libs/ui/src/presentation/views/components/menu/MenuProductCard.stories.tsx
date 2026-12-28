import type { Meta, StoryObj } from '@storybook/react';
import { ProductTag, Tag } from '../../../../domain';
import { MenuProductCard } from './MenuProductCard';

const category = {
  id: 1,
  name: 'Minuman',
  station: 'BAR' as const,
  createdAt: '2024-03-20T00:00:00.000Z',
};

const makeTag = (overrides: Partial<Tag> & Pick<Tag, 'id' | 'name'>): Tag => ({
  color: 'blue',
  isHighlighted: true,
  sortOrder: overrides.id,
  variantCount: 0,
  createdAt: '2024-03-20T00:00:00.000Z',
  ...overrides,
});

const makeProductTag = (
  tag: Tag,
  scope: ProductTag['scope'],
  variantIds: number[] = []
): ProductTag => ({
  tag,
  scope,
  variantIds,
  taggedAt: '2024-03-20T00:00:00.000Z',
});

const bestSeller = makeTag({ id: 1, name: 'Best Seller', color: 'orange' });
const newTag = makeTag({ id: 2, name: 'New', color: 'green' });
const recommended = makeTag({ id: 3, name: 'Recommended', color: 'purple' });

const pancong = {
  id: 6,
  name: 'Pancong',
  description: 'Kue pancong isi 3 rasa',
  category: { ...category, name: 'Makanan', station: 'KITCHEN' as const },
  imageUrl: '',
  saleType: 'purchase' as const,
  status: 'published' as const,
  options: [],
  createdAt: '2024-03-20T00:00:00.000Z',
  isAvailable: true,
  availabilityTracking: 'none' as const,
  materials: [],
  isSellable: true,
};

const meta: Meta<typeof MenuProductCard> = {
  title: 'Components/Menu/MenuProductCard',
  component: MenuProductCard,
  args: {
    onPress: () => {
      // Storybook action stand-in
    },
  },
};

export default meta;
type Story = StoryObj<typeof MenuProductCard>;

export const WithDescriptionAndPrice: Story = {
  args: {
    product: {
      id: 1,
      name: 'Es Kopi Susu',
      description: 'Kopi susu gula aren dengan es',
      category,
      imageUrl: '',
      saleType: 'purchase',
      status: 'published',
      options: [],
      createdAt: '2024-03-20T00:00:00.000Z',
      isAvailable: true,
      availabilityTracking: 'none',
      materials: [],
      isSellable: true,
      tags: [],
    },
    startingPrice: 18000,
  },
};

export const NoDescription: Story = {
  args: {
    product: {
      id: 2,
      name: 'Nasi Goreng',
      description: '',
      category: { ...category, name: 'Makanan', station: 'KITCHEN' },
      imageUrl: '',
      saleType: 'purchase',
      status: 'published',
      options: [],
      createdAt: '2024-03-20T00:00:00.000Z',
      isAvailable: true,
      availabilityTracking: 'none',
      materials: [],
      isSellable: true,
      tags: [],
    },
    startingPrice: 25000,
  },
};

export const NoPrice: Story = {
  args: {
    product: {
      id: 3,
      name: 'Teh Manis',
      description: '',
      category,
      imageUrl: '',
      saleType: 'purchase',
      status: 'published',
      options: [],
      createdAt: '2024-03-20T00:00:00.000Z',
      isAvailable: true,
      availabilityTracking: 'none',
      materials: [],
      isSellable: true,
      tags: [],
    },
    startingPrice: null,
  },
};

export const WithImage: Story = {
  args: {
    product: {
      id: 4,
      name: 'Es Kopi Susu',
      description: 'Kopi susu gula aren dengan es',
      category,
      imageUrl: 'https://picsum.photos/120/120',
      saleType: 'purchase',
      status: 'published',
      options: [],
      createdAt: '2024-03-20T00:00:00.000Z',
      isAvailable: true,
      availabilityTracking: 'none',
      materials: [],
      isSellable: true,
      tags: [],
    },
    startingPrice: 18000,
  },
};

export const WithMatchedLabels: Story = {
  args: {
    product: {
      id: 1,
      name: 'Teh',
      description: 'Teh khas nusantara',
      category,
      imageUrl: '',
      saleType: 'purchase',
      status: 'published',
      options: [
        {
          id: 1,
          name: 'Rasa',
          values: [
            { id: 1, name: 'Earl Grey' },
            { id: 2, name: 'Jasmine' },
          ],
          showOnMenuCard: false,
        },
      ],
      createdAt: '2024-03-20T00:00:00.000Z',
      isAvailable: true,
      availabilityTracking: 'none',
      materials: [],
      isSellable: true,
      tags: [],
    },
    startingPrice: 10000,
    matchedLabels: ['Earl Grey'],
  },
};

export const SoldOut: Story = {
  args: {
    product: {
      id: 5,
      name: 'Pancong',
      description: 'Kue pancong isi 3 rasa',
      category: { ...category, name: 'Makanan', station: 'KITCHEN' },
      imageUrl: '',
      saleType: 'purchase',
      status: 'published',
      options: [],
      createdAt: '2024-03-20T00:00:00.000Z',
      isAvailable: true,
      availabilityTracking: 'product',
      materials: [],
      availableQuantity: 0,
      isSellable: false,
      tags: [],
    },
    startingPrice: 8000,
  },
};

export const ProductScopeTag: Story = {
  args: {
    product: {
      ...pancong,
      tags: [makeProductTag(bestSeller, 'product')],
    },
    startingPrice: 8000,
  },
};

export const VariantScopeTag: Story = {
  args: {
    product: {
      ...pancong,
      tags: [
        makeProductTag(bestSeller, 'product'),
        makeProductTag(newTag, 'variant', [11]),
      ],
    },
    variantNameById: { 11: 'Ice Cream' },
    startingPrice: 8000,
  },
};

export const VariantScopeTagOnly: Story = {
  args: {
    product: {
      ...pancong,
      tags: [makeProductTag(newTag, 'variant', [11])],
    },
    variantNameById: { 11: 'Ice Cream' },
    startingPrice: 8000,
  },
};

export const MultipleVariantsTagged: Story = {
  args: {
    product: {
      ...pancong,
      tags: [makeProductTag(newTag, 'variant', [11, 12])],
    },
    variantNameById: { 11: 'Ice Cream', 12: 'Matcha' },
    startingPrice: 8000,
  },
};

export const TagOverflow: Story = {
  args: {
    product: {
      ...pancong,
      tags: [
        makeProductTag(bestSeller, 'product'),
        makeProductTag(newTag, 'variant', [11]),
        makeProductTag(recommended, 'product'),
      ],
    },
    variantNameById: { 11: 'Ice Cream' },
    startingPrice: 8000,
  },
};

const esKopiSusu = {
  id: 20,
  name: 'Es Kopi Susu',
  description: 'Espresso, susu segar, dan es batu',
  category,
  imageUrl: '',
  saleType: 'purchase' as const,
  status: 'published' as const,
  createdAt: '2024-03-20T00:00:00.000Z',
  isAvailable: true,
  availabilityTracking: 'none' as const,
  materials: [],
  isSellable: true,
  tags: [],
};

const rasaOption = {
  id: 21,
  name: 'Rasa',
  values: [
    { id: 211, name: 'Original' },
    { id: 212, name: 'Gula Aren' },
    { id: 213, name: 'Pandan' },
  ],
  showOnMenuCard: true,
};

const suhuOption = {
  id: 22,
  name: 'Suhu',
  values: [
    { id: 221, name: 'Dingin' },
    { id: 222, name: 'Panas' },
  ],
  showOnMenuCard: false,
};

export const WithVisibleOptions: Story = {
  args: {
    product: { ...esKopiSusu, options: [rasaOption, suhuOption] },
    startingPrice: 18000,
  },
};

export const TwoVisibleOptions: Story = {
  args: {
    product: {
      ...esKopiSusu,
      options: [
        rasaOption,
        {
          id: 23,
          name: 'Ukuran',
          values: [
            { id: 231, name: 'Regular' },
            { id: 232, name: 'Large' },
          ],
          showOnMenuCard: true,
        },
        suhuOption,
      ],
    },
    startingPrice: 18000,
  },
};

export const AllOptionsHidden: Story = {
  args: {
    product: {
      ...esKopiSusu,
      options: [{ ...rasaOption, showOnMenuCard: false }, suhuOption],
    },
    startingPrice: 18000,
  },
};

export const ManyValuesOverflow: Story = {
  args: {
    product: {
      ...esKopiSusu,
      name: 'Soft Cookies',
      description: 'Cookies lembut, dipanggang setiap pagi',
      options: [
        {
          id: 24,
          name: 'Rasa',
          values: [
            'Original',
            'Matcha',
            'Red Velvet',
            'Double Choco',
            'Cheese',
            'Tiramisu',
            'Biscoff',
            'Oreo',
          ].map((name, index) => ({ id: 240 + index, name })),
          showOnMenuCard: true,
        },
      ],
    },
    startingPrice: 12000,
  },
};

export const VisibleOptionWithSearchMatch: Story = {
  args: {
    product: { ...esKopiSusu, options: [rasaOption, suhuOption] },
    startingPrice: 18000,
    matchedLabels: ['Gula Aren', 'Panas'],
  },
};

export const SoldOutWithOptions: Story = {
  args: {
    product: {
      ...esKopiSusu,
      isSellable: false,
      options: [rasaOption, suhuOption],
    },
    startingPrice: 18000,
  },
};
