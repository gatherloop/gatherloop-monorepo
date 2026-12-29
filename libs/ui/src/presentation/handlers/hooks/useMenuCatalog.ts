import { match, P } from 'ts-pattern';
import { Category } from '../../../domain/entities/Category';
import { Product } from '../../../domain/entities/Product';
import { Variant } from '../../../domain/entities/Variant';
import {
  MenuItemDetailState,
  MenuItemDetailUsecase,
} from '../../../domain/usecases/menuItemDetail';
import { MenuListUsecase } from '../../../domain/usecases/menuList';
import {
  buildTagHighlights,
  matchMenuSearch,
  resolveOptionValueAvailability,
  TagHighlightEntry,
} from '../../../utils';
import { MenuCatalogProps } from '../../views/components/menu/MenuCatalog';
import { MenuItemDetailScreenProps } from '../../views/screens/order/MenuItemDetailScreen';
import { useUsecase } from './useUsecase';

export type MenuCatalogItemDetail =
  | (Omit<MenuItemDetailScreenProps, 'ordering'> & { isOpen: true })
  | null;

function groupByCategory(products: Product[], categories: Category[]) {
  return categories
    .map((category) => ({
      category,
      products: products.filter(
        (product) => product.category.id === category.id
      ),
    }))
    .filter((group) => group.products.length > 0);
}

function computePreselectedOptionValueIds(
  query: string,
  product: Product,
  variant: Variant | undefined
): number[] {
  if (variant) return variant.values.map((value) => value.optionValueId);
  return matchMenuSearch(query, product).matchedOptionValues.map(
    (value) => value.id
  );
}

function computeStartingPriceByProductId(
  variants: Variant[]
): Record<number, number> {
  return variants.reduce<Record<number, number>>((acc, variant) => {
    const productId = variant.product.id;
    if (acc[productId] === undefined || variant.price < acc[productId]) {
      acc[productId] = variant.price;
    }
    return acc;
  }, {});
}

function computeVariantNameById(variants: Variant[]): Record<number, string> {
  return Object.fromEntries(
    variants.map((variant) => [variant.id, variant.name])
  );
}

function computeMatchedLabels(
  query: string,
  product: Product,
  variants: Variant[]
): string[] {
  const searchResult = matchMenuSearch(query, product);
  if (!searchResult.matched) return [];

  const productVariants = variants.filter(
    (variant) => variant.product.id === product.id
  );
  const optionValueAvailability = resolveOptionValueAvailability(
    product,
    productVariants,
    []
  );

  return [...searchResult.matchedOptionValues]
    .sort(
      (a, b) =>
        Number(optionValueAvailability[b.id] ?? false) -
        Number(optionValueAvailability[a.id] ?? false)
    )
    .map((value) => value.name);
}

function computeMatchedLabelsByProductId(
  query: string,
  products: Product[],
  variants: Variant[]
): Record<number, string[]> {
  return products.reduce<Record<number, string[]>>((acc, product) => {
    const labels = computeMatchedLabels(query, product, variants);
    if (labels.length > 0) acc[product.id] = labels;
    return acc;
  }, {});
}

function toItemDetailScreenVariant(
  state: MenuItemDetailState
): MenuItemDetailScreenProps['variant'] {
  if (state.type === 'idle' || state.type === 'loadingProduct') {
    return { type: 'loading' };
  }
  if (!state.product) {
    return { type: 'error' };
  }
  return {
    type: 'ready',
    product: state.product,
    price: state.variant?.price ?? null,
    variantErrorMessage: state.type === 'error' ? state.errorMessage : null,
    isVariantSellable: state.variant?.isSellable ?? null,
    variantTags: state.variant?.tags ?? [],
    remainingQuantity: state.variant?.isSellable
      ? state.variant.sellableQuantity
      : undefined,
  };
}

function getMissingOptionNames(
  product: Product | null,
  selectedOptionValueIds: number[]
): string[] {
  if (!product) return [];
  return product.options
    .filter(
      (option) =>
        !option.values.some((value) =>
          selectedOptionValueIds.includes(value.id)
        )
    )
    .map((option) => option.name);
}

function computeOptionValueAvailability(
  product: Product | null,
  variants: Variant[],
  selectedOptionValueIds: number[]
): Record<number, boolean> {
  if (!product) return {};
  const productVariants = variants.filter(
    (variant) => variant.product.id === product.id
  );
  return resolveOptionValueAvailability(
    product,
    productVariants,
    selectedOptionValueIds
  );
}

export const useMenuCatalog = (
  menuListUsecase: MenuListUsecase,
  menuItemDetailUsecase: MenuItemDetailUsecase
) => {
  const menuList = useUsecase(menuListUsecase);
  const menuItemDetail = useUsecase(menuItemDetailUsecase);

  const groups = groupByCategory(
    menuList.state.products,
    menuList.state.categories
  );

  const visibleGroups =
    menuList.state.selectedCategoryId === null
      ? groups
      : groups.filter(
          (group) => group.category.id === menuList.state.selectedCategoryId
        );

  const allHighlights = buildTagHighlights(
    menuList.state.products,
    menuList.state.variants
  );

  const selectedTagHighlight =
    allHighlights.find(
      (highlight) => highlight.tag.id === menuList.state.selectedTagId
    ) ?? null;

  const shouldShowHighlightSections =
    menuList.state.query === '' &&
    menuList.state.selectedCategoryId === null &&
    menuList.state.selectedTagId === null;

  const selectItem = (product: Product, variant?: Variant) =>
    menuItemDetail.dispatch({
      type: 'SELECT_PRODUCT',
      productId: product.id,
      product,
      preselectedOptionValueIds: computePreselectedOptionValueIds(
        menuList.state.query,
        product,
        variant
      ),
    });

  const catalogProps: Omit<MenuCatalogProps, 'notice'> = {
    searchValue: menuList.state.query,
    onSearchValueChange: (query: string) =>
      menuList.dispatch({
        type: 'CHANGE_PARAMS',
        query,
        fetchDebounceDelay: 600,
      }),
    isSearching:
      menuList.state.type === 'changingParams' ||
      menuList.state.type === 'revalidating',
    chipCategories: groups.map((group) => group.category),
    selectedCategoryId: menuList.state.selectedCategoryId,
    onSelectCategory: (categoryId: number | null) =>
      menuList.dispatch({
        type: 'CHANGE_PARAMS',
        selectedCategoryId: categoryId,
        selectedTagId: null,
        fetchDebounceDelay: 0,
      }),
    chipTags: allHighlights.map((highlight) => highlight.tag),
    selectedTagId: menuList.state.selectedTagId,
    onSelectTag: (tagId: number) =>
      menuList.dispatch({
        type: 'CHANGE_PARAMS',
        selectedTagId: tagId,
        fetchDebounceDelay: 0,
      }),
    onRetryButtonPress: () => menuList.dispatch({ type: 'FETCH' }),
    onItemPress: (product: Product) => selectItem(product),
    highlightSections: shouldShowHighlightSections ? allHighlights : [],
    onHighlightEntryPress: (entry: TagHighlightEntry) =>
      selectItem(
        entry.product,
        entry.kind === 'variant' ? entry.variant : undefined
      ),
    startingPriceByProductId: computeStartingPriceByProductId(
      menuList.state.variants
    ),
    matchedLabelsByProductId: computeMatchedLabelsByProductId(
      menuList.state.query,
      menuList.state.products,
      menuList.state.variants
    ),
    variantNameById: computeVariantNameById(menuList.state.variants),
    variant: match(menuList.state)
      .returnType<MenuCatalogProps['variant']>()
      .with({ type: P.union('idle', 'loading') }, () => ({
        type: 'loading',
      }))
      .with({ type: P.union('changingParams', 'loaded', 'revalidating') }, () =>
        menuList.state.selectedTagId !== null
          ? selectedTagHighlight
            ? {
                type: 'tagLoaded',
                tag: selectedTagHighlight.tag,
                entries: selectedTagHighlight.entries,
              }
            : { type: 'empty' }
          : {
              type: visibleGroups.length > 0 ? 'loaded' : 'empty',
              groups: visibleGroups,
            }
      )
      .with({ type: 'error' }, () => ({ type: 'error' }))
      .exhaustive(),
  };

  const missingOptionNames = getMissingOptionNames(
    menuItemDetail.state.product,
    menuItemDetail.state.selectedOptionValueIds
  );

  const itemDetail: MenuCatalogItemDetail =
    menuItemDetail.state.productId === null
      ? null
      : {
          isOpen: true,
          onOpenChange: (isOpen) => {
            if (!isOpen) menuItemDetail.dispatch({ type: 'CLEAR_PRODUCT' });
          },
          variant: toItemDetailScreenVariant(menuItemDetail.state),
          selectedOptionValueIds: menuItemDetail.state.selectedOptionValueIds,
          onSelectOptionValue: (optionId, optionValueId) =>
            menuItemDetail.dispatch({
              type: 'SELECT_OPTION_VALUE',
              optionId,
              optionValueId,
            }),
          optionValueAvailability: computeOptionValueAvailability(
            menuItemDetail.state.product,
            menuList.state.variants,
            menuItemDetail.state.selectedOptionValueIds
          ),
          missingOptionNames,
          onRetryButtonPress: () => menuItemDetail.dispatch({ type: 'FETCH' }),
        };

  return {
    menuItemDetail,
    catalogProps,
    itemDetail,
    missingOptionNames,
  };
};
