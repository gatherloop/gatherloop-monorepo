import { ApiWalletRepository } from '@gatherloop-pos/ui';
import {
  WalletTransferList,
  WalletTransferListProps,
} from '@gatherloop-pos/ui/pos';
import { QueryClient } from '@tanstack/react-query';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  WalletTransferListProps,
  { walletId: string }
> = withPageAccess('wallet.view', async (ctx) => {
  const walletId = parseInt(ctx.params?.walletId ?? '');
  const client = new QueryClient();
  const walletRepository = new ApiWalletRepository(client);

  const wallet = await walletRepository.fetchWalletById(walletId, {
    headers: { Cookie: ctx.req.headers.cookie },
  });
  const walletTransfers = await walletRepository.fetchWalletTransferList(
    walletId,
    {
      headers: { Cookie: ctx.req.headers.cookie },
    }
  );

  return {
    props: {
      walletDetailParams: { wallet, walletId },
      walletTransferListParams: { walletId, walletTransfers },
    },
  };
});

export default WalletTransferList;
