import {
  ApiTransactionRepository,
  ApiProductRepository,
  ApiCouponRepository,
  ApiWalletRepository,
  toSerializableProps,
} from '@gatherloop-pos/ui';
import {
  TransactionUpdate,
  TransactionUpdateProps,
} from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  TransactionUpdateProps,
  { transactionId: string }
> = withPageAccess('transaction.update', async (ctx) => {
  const client = new QueryClient();
  const transactionRepository = new ApiTransactionRepository(client);
  const productRepository = new ApiProductRepository(client);
  const couponRepository = new ApiCouponRepository(client);
  const walletRepository = new ApiWalletRepository(client);

  const transactionId = parseInt(ctx.params?.transactionId ?? '');
  const transaction = await transactionRepository.fetchTransactionById(
    transactionId,
    { headers: { Cookie: ctx.req.headers.cookie } }
  );

  const page = 1;
  const itemPerPage = 100;
  const query = '';
  const orderBy = 'desc';
  const sortBy = 'created_at';

  const { products, totalItem } = await productRepository.fetchProductList(
    {
      page,
      itemPerPage,
      orderBy,
      query,
      sortBy,
      saleType: 'purchase',
      status: 'published',
    },
    { headers: { Cookie: ctx.req.headers.cookie } }
  );

  const wallets = await walletRepository.fetchWalletList({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  const coupons = await couponRepository.fetchCouponList({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: toSerializableProps({
      transactionUpdateParams: { transaction, transactionId },
      transactionItemSelectParams: {
        products,
        totalItem,
        itemPerPage,
        orderBy,
        page,
        query,
        sortBy,
      },
      transactionPayParams: {
        wallets,
      },
      couponListParams: {
        coupons,
      },
    }),
  };
});

export default TransactionUpdate;
