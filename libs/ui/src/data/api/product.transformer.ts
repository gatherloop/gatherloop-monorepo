// eslint-disable-next-line @nx/enforce-module-boundaries
import {
  Product as ApiProduct,
  ProductMaterial as ApiProductMaterial,
} from '../../../../api-contract/src';
import { Product, ProductForm } from '../../domain';
import { toCategory } from './category.transformer';
import { toMaterial } from './material.transformer';
import { toProductTag } from './tag.transformer';

export function toProduct(product: ApiProduct): Product {
  return {
    id: product.id,
    createdAt: product.createdAt,
    name: product.name,
    imageUrl: product.imageUrl,
    category: toCategory(product.category),
    description: product.description ?? '',
    recipe: product.recipe ?? '',
    options: product.options,
    saleType: product.saleType,
    status: product.status,
    isAvailable: product.isAvailable,
    availabilityTracking: product.availabilityTracking,
    availableQuantity: product.availableQuantity,
    isSellable: product.isSellable,
    sellableQuantity: product.sellableQuantity,
    tags: product.tags.map(toProductTag),
    materials: toProductMaterials(product.materials),
  };
}

export function toProductMaterials(
  productMaterials: ApiProductMaterial[] | undefined
): Product['materials'] {
  return (productMaterials ?? []).map(({ id, amount, material }) => ({
    id,
    materialId: material.id,
    material: toMaterial(material),
    amount,
  }));
}

export function toApiProduct(form: ProductForm) {
  return {
    name: form.name,
    categoryId: form.categoryId,
    imageUrl: form.imageUrl,
    description: form.description,
    recipe: form.recipe,
    options: form.options,
    saleType: form.saleType,
    status: form.status,
    availabilityTracking: form.availabilityTracking,
    materials: form.materials.map(({ id, materialId, amount }) => ({
      id,
      materialId,
      amount,
    })),
  };
}
