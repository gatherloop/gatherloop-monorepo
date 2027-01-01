import {
  ApiMaterialRepository,
  getUrlFromCtx,
  UrlMaterialListQueryRepository,
} from '@gatherloop-pos/ui';
import {
  MaterialList,
  MaterialListProps,
} from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  MaterialListProps
> = withPageAccess('material.view', async (ctx) => {
  const url = getUrlFromCtx(ctx);
  const client = new QueryClient();
  const materialRepository = new ApiMaterialRepository(client);
  const materialListQueryRepository = new UrlMaterialListQueryRepository();
  const page = materialListQueryRepository.getPage(url);
  const itemPerPage = materialListQueryRepository.getItemPerPage(url);
  const sortBy = materialListQueryRepository.getSortBy(url);
  const orderBy = materialListQueryRepository.getOrderBy(url);
  const query = materialListQueryRepository.getSearchQuery(url);
  const stockCheckStatus = materialListQueryRepository.getStockCheckStatus(url);
  const { materials, totalItem } = await materialRepository.fetchMaterialList(
    {
      page,
      itemPerPage,
      orderBy,
      query,
      sortBy,
      stockCheckStatus,
    },
    {
      headers: { Cookie: ctx.req.headers.cookie },
    }
  );

  return {
    props: {
      materialListParams: {
        materials,
        totalItem,
        itemPerPage,
        orderBy,
        page,
        query,
        sortBy,
        stockCheckStatus,
      },
    },
  };
});

export default MaterialList;
