import { ApiBudgetRepository } from '@gatherloop-pos/ui';
import {
  BudgetList,
  BudgetListProps,
} from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<BudgetListProps> = withPageAccess('budget.view', async (ctx) => {
  const client = new QueryClient();
  const budgetRepository = new ApiBudgetRepository(client);
  const budgets = await budgetRepository.fetchBudgetList({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return { props: { budgetListParams: { budgets } } };
});

export default BudgetList;
