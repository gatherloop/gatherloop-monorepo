import { QueryClient } from '@tanstack/react-query';
import { ApiMenuRepository } from '../../data/api/menu';
import { UrlMenuItemQueryRepository } from '../../data/url/menuItemQuery';
import { Category } from '../../domain/entities/Category';
import { Product } from '../../domain/entities/Product';
import { Variant } from '../../domain/entities/Variant';
import { MenuItemDetailUsecase } from '../../domain/usecases/menuItemDetail';
import { MenuListUsecase } from '../../domain/usecases/menuList';
import { MenuBrowseHandler } from '../../presentation/handlers/order/MenuBrowseHandler';

export type MenuBrowseProps = {
  products: Product[];
  categories: Category[];
  variants: Variant[];
  selectedProductId: number | null;
};

export function MenuBrowse({
  products,
  categories,
  variants,
  selectedProductId,
}: MenuBrowseProps) {
  const menuRepository = new ApiMenuRepository(new QueryClient());

  const menuListUsecase = new MenuListUsecase(menuRepository, {
    products,
    categories,
    variants,
  });
  const selectedProduct =
    selectedProductId !== null
      ? products.find((product) => product.id === selectedProductId) ?? null
      : null;
  const menuItemDetailUsecase = new MenuItemDetailUsecase(
    menuRepository,
    new UrlMenuItemQueryRepository(),
    { productId: selectedProductId, product: selectedProduct }
  );

  return (
    <MenuBrowseHandler
      menuListUsecase={menuListUsecase}
      menuItemDetailUsecase={menuItemDetailUsecase}
    />
  );
}
