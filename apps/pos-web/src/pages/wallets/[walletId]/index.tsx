import { ApiWalletRepository } from '@gatherloop-pos/ui';
import {
  WalletUpdate,
  WalletUpdateProps,
} from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  WalletUpdateProps,
  { walletId: string }
> = withPageAccess('wallet.update', async (ctx) => {
  const walletId = parseInt(ctx.params?.walletId ?? '');
  const client = new QueryClient();
  const walletRepository = new ApiWalletRepository(client);

  const wallet = await walletRepository.fetchWalletById(walletId, {
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { walletUpdateParams: { wallet, walletId } },
  };
});

export default WalletUpdate;
