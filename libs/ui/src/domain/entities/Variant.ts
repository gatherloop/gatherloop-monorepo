import { z } from 'zod';
import {
  Material,
  MaterialAmount,
  MaterialAmountForm,
  materialAmountFormSchema,
} from './Material';
import { Product } from './Product';
import { VariantTag } from './Tag';

export type PricingTier = {
  upToMinutes: number;
  price: number;
};

export type VariantSortBy = 'created_at' | 'name';

export type Variant = {
  id: number;
  name: string;
  price: number;
  description?: string;
  recipe?: string;
  imageUrl?: string;
  materials: MaterialAmount[];
  product: Product;
  createdAt: string;
  values: VariantValue[];
  pricingTiers: PricingTier[];
  isAvailable: boolean;
  availableQuantity?: number;
  isSellable: boolean;
  sellableQuantity?: number;
  tags: VariantTag[];
};

export type VariantValue = {
  id: number;
  variantId: number;
  optionValueId: number;
  optionValue: {
    id: number;
    name: string;
  };
};

export type VariantForm = {
  name: string;
  price: number;
  description?: string;
  recipe?: string;
  imageUrl?: string;
  materials: MaterialAmountForm[];
  productId: number;
  values: {
    id?: number;
    optionValueId: number;
  }[];
  pricingTiers: PricingTier[];
  tagIds: number[];
};

export const variantFormSchema = z.object({
  productId: z.number(),
  name: z.string().min(1),
  description: z.string(),
  recipe: z.string(),
  imageUrl: z.string().optional(),
  materials: materialAmountFormSchema,
  values: z.array(z.lazy(() => z.object({ optionValueId: z.number() }))),
  pricingTiers: z.array(
    z.lazy(() => z.object({ upToMinutes: z.number(), price: z.number() }))
  ),
  tagIds: z.array(z.number()),
});

export type EffectiveMaterialSource = 'product' | 'variant' | 'override';

export type EffectiveMaterial = {
  materialId: number;
  amount: number;
  material: Material;
  source: EffectiveMaterialSource;
};

type MaterialAmountLike = Pick<
  MaterialAmountForm,
  'materialId' | 'amount' | 'material'
>;

export const getEffectiveMaterials = (
  productMaterials: MaterialAmountLike[],
  variantMaterials: MaterialAmountLike[]
): EffectiveMaterial[] => {
  const variantMaterialIds = new Set(
    variantMaterials.map(({ materialId }) => materialId)
  );
  const productMaterialIds = new Set(
    productMaterials.map(({ materialId }) => materialId)
  );

  const inherited = productMaterials
    .filter(({ materialId }) => !variantMaterialIds.has(materialId))
    .map(({ materialId, amount, material }) => ({
      materialId,
      amount,
      material,
      source: 'product' as const,
    }));

  const ownMaterials = variantMaterials.map(
    ({ materialId, amount, material }) => ({
      materialId,
      amount,
      material,
      source: productMaterialIds.has(materialId)
        ? ('override' as const)
        : ('variant' as const),
    })
  );

  return [...inherited, ...ownMaterials];
};

export const getFoodCost = (materials: MaterialAmountLike[]): number =>
  materials.reduce(
    (total, { material, amount }) => total + material.price * amount,
    0
  );
