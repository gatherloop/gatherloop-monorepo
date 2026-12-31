import { ApiCalculationRepository } from '@gatherloop-pos/ui';
import {
  CalculationList,
  CalculationListProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<CalculationListProps> = withPageAccess('calculation.view', async (ctx) => {
  const client = new QueryClient();
  const calculationRepository = new ApiCalculationRepository(client);
  const calculations = await calculationRepository.fetchCalculationList({
    headers: { Cookie: ctx.req.headers.cookie },
  });
  return {
    props: { calculationListParams: { calculations } },
  };
});

export default CalculationList;
