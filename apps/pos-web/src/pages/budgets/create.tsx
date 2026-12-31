import { BudgetCreate } from '@gatherloop-pos/ui/pos';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps = withPageAccess(
  'budget.create',
  async () => ({ props: {} })
);

export default BudgetCreate;
