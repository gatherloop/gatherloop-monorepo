import { ApiWalletRepository } from '@gatherloop-pos/ui';
import {
  WalletList,
  WalletListProps,
} from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  WalletListProps
> = withPageAccess('wallet.view', async (ctx) => {
  const client = new QueryClient();
  const walletRepository = new ApiWalletRepository(client);
  const wallets = await walletRepository.fetchWalletList({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { walletListParams: { wallets } },
  };
});

export default WalletList;
