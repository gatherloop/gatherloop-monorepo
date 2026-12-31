import {
  ApiBudgetRepository,
  ApiWalletRepository,
} from '@gatherloop-pos/ui';
import {
  ExpenseCreate,
  ExpenseCreateProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  ExpenseCreateProps
> = withPageAccess('expense.create', async (ctx) => {
  const client = new QueryClient();
  const budgetRepository = new ApiBudgetRepository(client);
  const walletRepository = new ApiWalletRepository(client);

  const budgets = await budgetRepository.fetchBudgetList({
    headers: { Cookie: ctx.req.headers.cookie },
  });
  const wallets = await walletRepository.fetchWalletList({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { expenseCreateParams: { budgets, wallets } },
  };
});

export default ExpenseCreate;
