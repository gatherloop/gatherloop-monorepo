import {
  ApiStockCheckRepository,
  getUrlFromCtx,
  UrlStockCheckListQueryRepository,
} from '@gatherloop-pos/ui';
import {
  StockCheckList,
  StockCheckListProps,
} from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  StockCheckListProps
> = withPageAccess('stock_check.view', async (ctx) => {
  const url = getUrlFromCtx(ctx);
  const client = new QueryClient();
  const stockCheckRepository = new ApiStockCheckRepository(client);
  const stockCheckListQueryRepository = new UrlStockCheckListQueryRepository();
  const page = stockCheckListQueryRepository.getPage(url);
  const itemPerPage = stockCheckListQueryRepository.getItemPerPage(url);
  const sortBy = stockCheckListQueryRepository.getSortBy(url);
  const orderBy = stockCheckListQueryRepository.getOrderBy(url);
  const { stockChecks, totalItem } = await stockCheckRepository.fetchStockCheckList(
    { page, itemPerPage, orderBy, sortBy },
    { headers: { Cookie: ctx.req.headers.cookie } }
  );

  return {
    props: {
      stockCheckListParams: {
        stockChecks,
        totalItem,
        itemPerPage,
        orderBy,
        page,
        sortBy,
      },
    },
  };
});

export default StockCheckList;
