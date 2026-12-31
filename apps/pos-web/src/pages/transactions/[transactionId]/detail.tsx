import { ApiTransactionRepository } from '@gatherloop-pos/ui';
import {
  TransactionDetail,
  TransactionDetailProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  TransactionDetailProps,
  { transactionId: string }
> = withPageAccess('transaction.view', async (ctx) => {
  const client = new QueryClient();
  const transactionRepository = new ApiTransactionRepository(client);

  const transactionId = parseInt(ctx.params?.transactionId ?? '');
  const transaction = await transactionRepository.fetchTransactionById(
    transactionId,
    { headers: { Cookie: ctx.req.headers.cookie } }
  );

  return {
    props: { transactionDetailParams: { transaction, transactionId } },
  };
});

export default TransactionDetail;
