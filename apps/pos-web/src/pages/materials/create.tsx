import {
  ApiSupplierRepository,
  UrlSupplierListQueryRepository,
} from '@gatherloop-pos/ui';
import {
  MaterialCreate,
  MaterialCreateProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  MaterialCreateProps
> = withPageAccess('material.create', async (ctx) => {
  const client = new QueryClient();
  const supplierRepository = new ApiSupplierRepository(client);
  const supplierListQueryRepository = new UrlSupplierListQueryRepository();

  const { suppliers, totalItem } = await supplierRepository.fetchSupplierList(
    {
      page: supplierListQueryRepository.getPage(),
      itemPerPage: 100,
      query: '',
      sortBy: supplierListQueryRepository.getSortBy(),
      orderBy: supplierListQueryRepository.getOrderBy(),
    },
    { headers: { Cookie: ctx.req.headers.cookie } }
  );

  return {
    props: {
      supplierListParams: { suppliers, totalItem, itemPerPage: 100 },
    },
  };
});

export default MaterialCreate;
