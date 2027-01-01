import { ApiBudgetRepository } from '@gatherloop-pos/ui';
import {
  BudgetUpdate,
  BudgetUpdateProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  BudgetUpdateProps,
  { budgetId: string }
> = withPageAccess('budget.update', async (ctx) => {
  const client = new QueryClient();
  const budgetRepository = new ApiBudgetRepository(client);
  const budgetId = parseInt(ctx.params?.budgetId ?? '');
  const budget = await budgetRepository.fetchBudgetById(budgetId, {
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { budgetUpdateParams: { budget, budgetId } },
  };
});

export default BudgetUpdate;
