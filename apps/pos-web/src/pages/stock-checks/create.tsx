import { ApiMaterialRepository } from '@gatherloop-pos/ui';
import {
  StockCheckCreate,
  StockCheckCreateProps,
} from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  StockCheckCreateProps
> = withPageAccess('stock_check.create', async (ctx) => {
  const client = new QueryClient();
  const materialRepository = new ApiMaterialRepository(client);

  const { materials } = await materialRepository.fetchMaterialList(
    {
      page: 1,
      itemPerPage: 1000,
      orderBy: 'asc',
      query: '',
      sortBy: 'created_at',
      stockCheckStatus: 'required',
    },
    { headers: { Cookie: ctx.req.headers.cookie } }
  );

  return {
    props: {
      stockCheckCreateParams: {
        items: materials.map((material) => ({
          materialId: material.id,
          materialName: material.name,
          purchaseUnit: material.purchaseUnit,
          currentStock: null,
        })),
      },
    },
  };
});

export default StockCheckCreate;
