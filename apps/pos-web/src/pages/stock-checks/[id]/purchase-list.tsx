import { ApiPurchaseListRepository } from '@gatherloop-pos/ui';
import {
  StockCheckPurchaseList,
  StockCheckPurchaseListProps,
} from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  StockCheckPurchaseListProps,
  { id: string }
> = withPageAccess('stock_check.view', async (ctx) => {
  const client = new QueryClient();
  const purchaseListRepository = new ApiPurchaseListRepository(client);

  const stockCheckId = parseInt(ctx.params?.id ?? '');
  const purchaseList = await purchaseListRepository.fetchPurchaseList(
    stockCheckId,
    { headers: { Cookie: ctx.req.headers.cookie } }
  );

  return {
    props: {
      purchaseListGetParams: {
        stockCheckId,
        purchaseList,
      },
    },
  };
});

export default StockCheckPurchaseList;
