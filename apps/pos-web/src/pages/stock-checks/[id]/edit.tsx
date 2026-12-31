import { ApiStockCheckRepository } from '@gatherloop-pos/ui';
import {
  StockCheckUpdate,
  StockCheckUpdateProps,
} from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  StockCheckUpdateProps,
  { id: string }
> = withPageAccess('stock_check.update', async (ctx) => {
  const client = new QueryClient();
  const stockCheckRepository = new ApiStockCheckRepository(client);

  const stockCheckId = parseInt(ctx.params?.id ?? '');
  const stockCheck = await stockCheckRepository.fetchStockCheckById(stockCheckId, {
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: {
      stockCheckUpdateParams: {
        stockCheck,
        stockCheckId,
      },
    },
  };
});

export default StockCheckUpdate;
