import {
  ApiVariantRepository,
  getUrlFromCtx,
  toSerializableProps,
  UrlVariantListQueryRepository,
} from '@gatherloop-pos/ui';
import { RecipeList, RecipeListProps } from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';

export const getServerSideProps: GetServerSideProps<RecipeListProps> = async (
  ctx
) => {
  const isLoggedIn = ctx.req.headers.cookie?.includes('Authorization');
  if (!isLoggedIn) {
    return {
      redirect: {
        destination: `/auth/login?redirect_to=${encodeURIComponent(
          ctx.resolvedUrl
        )}`,
        permanent: false,
      },
    };
  }

  const url = getUrlFromCtx(ctx);
  const client = new QueryClient();
  const variantRepository = new ApiVariantRepository(client);
  const variantListQueryRepository = new UrlVariantListQueryRepository();
  const page = variantListQueryRepository.getPage(url);
  const itemPerPage = variantListQueryRepository.getItemPerPage(url);
  const sortBy = variantListQueryRepository.getSortBy(url);
  const orderBy = variantListQueryRepository.getOrderBy(url);
  const query = variantListQueryRepository.getSearchQuery(url);
  const { variants, totalItem } = await variantRepository.fetchVariantList(
    {
      page,
      itemPerPage,
      orderBy,
      query,
      sortBy,
      optionValueIds: [],
      saleType: 'purchase',
    },
    { headers: { Cookie: ctx.req.headers.cookie } }
  );

  return {
    props: toSerializableProps({
      variantListParams: {
        variants,
        totalItem,
        itemPerPage,
        orderBy,
        page,
        query,
        sortBy,
      },
    }),
  };
};

export default RecipeList;
