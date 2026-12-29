import {
  ApiMenuRepository,
  getUrlFromCtx,
  toSerializableProps,
  UrlMenuItemQueryRepository,
} from '@gatherloop-pos/ui';
import { MenuBrowse, MenuBrowseProps } from '@gatherloop-pos/ui/order';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';

export const getServerSideProps: GetServerSideProps<MenuBrowseProps> = async (
  ctx
) => {
  const menu = await new ApiMenuRepository(new QueryClient())
    .fetchMenu({ query: '' })
    .catch(() => ({ products: [], categories: [], variants: [] }));

  return {
    props: toSerializableProps({
      products: menu.products,
      categories: menu.categories,
      variants: menu.variants,
      selectedProductId: new UrlMenuItemQueryRepository().getSelectedProductId(
        getUrlFromCtx(ctx)
      ),
    }),
  };
};

export default MenuBrowse;
