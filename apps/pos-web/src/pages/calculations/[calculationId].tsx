import {
  ApiCalculationRepository,
  ApiWalletRepository,
} from '@gatherloop-pos/ui';
import {
  CalculationUpdate,
  CalculationUpdateProps,
} from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  CalculationUpdateProps,
  { calculationId: string }
> = withPageAccess('calculation.update', async (ctx) => {
  const calculationId = parseInt(ctx.params?.calculationId ?? '');
  const client = new QueryClient();
  const calculationRepository = new ApiCalculationRepository(client);
  const walletRepository = new ApiWalletRepository(client);

  const wallets = await walletRepository.fetchWalletList({
    headers: { Cookie: ctx.req.headers.cookie },
  });
  const calculation = await calculationRepository.fetchCalculationById(
    calculationId,
    { headers: { Cookie: ctx.req.headers.cookie } }
  );

  return {
    props: { calculationUpdateParams: { calculation, calculationId, wallets } },
  };
});

export default CalculationUpdate;
