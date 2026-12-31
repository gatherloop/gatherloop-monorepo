import {
  ApiBudgetRepository,
  ApiExpenseRepository,
  ApiWalletRepository,
} from '@gatherloop-pos/ui';
import {
  ExpenseUpdate,
  ExpenseUpdateProps,
} from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  ExpenseUpdateProps,
  { expenseId: string }
> = withPageAccess('expense.update', async (ctx) => {
  const expenseId = parseInt(ctx.params?.expenseId ?? '');
  const client = new QueryClient();
  const expenseRepository = new ApiExpenseRepository(client);
  const budgetRepository = new ApiBudgetRepository(client);
  const walletRepository = new ApiWalletRepository(client);

  const expense = await expenseRepository.fetchExpenseById(expenseId, {
    headers: { Cookie: ctx.req.headers.cookie },
  });
  const budgets = await budgetRepository.fetchBudgetList({
    headers: { Cookie: ctx.req.headers.cookie },
  });
  const wallets = await walletRepository.fetchWalletList({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { expenseUpdateParams: { expense, budgets, expenseId, wallets } },
  };
});

export default ExpenseUpdate;
