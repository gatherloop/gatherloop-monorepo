import {
  ProductSaleType,
  Variant,
  VariantForm,
  VariantSortBy,
} from '../entities';

export interface VariantRepository {
  getVariantList: (params: {
    page: number;
    itemPerPage: number;
    query: string;
    sortBy: VariantSortBy;
    orderBy: 'asc' | 'desc';
    productId?: number;
    optionValueIds: number[];
    saleType?: ProductSaleType;
  }) => {
    variants: Variant[];
    totalItem: number;
  };

  fetchVariantList: (params: {
    page: number;
    itemPerPage: number;
    query: string;
    sortBy: VariantSortBy;
    orderBy: 'asc' | 'desc';
    productId?: number;
    optionValueIds: number[];
    saleType?: ProductSaleType;
  }) => Promise<{ variants: Variant[]; totalItem: number }>;

  fetchVariantById: (variantId: number) => Promise<Variant>;

  deleteVariantById: (variantId: number) => Promise<void>;

  createVariant: (formValues: VariantForm) => Promise<void>;

  updateVariant: (formValues: VariantForm, variantId: number) => Promise<void>;
}
