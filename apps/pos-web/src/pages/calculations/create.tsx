import { ApiWalletRepository } from '@gatherloop-pos/ui';
import {
  CalculationCreate,
  CalculationCreateProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<CalculationCreateProps> = withPageAccess('calculation.create', async (ctx) => {
  const client = new QueryClient();
  const walletRepository = new ApiWalletRepository(client);
  const wallets = await walletRepository.fetchWalletList({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { calculationCreateParams: { wallets } },
  };
});

export default CalculationCreate;
