import { ApiWalletRepository } from '@gatherloop-pos/ui';
import {
  WalletTransferCreate,
  WalletTransferCreateProps,
} from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  WalletTransferCreateProps,
  { walletId: string }
> = withPageAccess('wallet.transfer', async (ctx) => {
  const walletId = parseInt(ctx.params?.walletId ?? '');
  const client = new QueryClient();
  const walletRepository = new ApiWalletRepository(client);
  const wallets = await walletRepository.fetchWalletList({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return {
    props: { walletTransferCreateParams: { fromWalletId: walletId, wallets } },
  };
});

export default WalletTransferCreate;
