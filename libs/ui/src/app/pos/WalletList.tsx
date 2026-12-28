import {
  ApiAuthRepository,
  ApiWalletRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  WalletListParams,
  WalletListUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { WalletListHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type WalletListProps = {
  walletListParams: WalletListParams;
};

export function WalletList({ walletListParams }: WalletListProps) {
  const client = new QueryClient();
  const walletRepository = new ApiWalletRepository(client);
  const authRepository = new ApiAuthRepository();

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const walletListUsecase = new WalletListUsecase(
    walletRepository,
    walletListParams
  );

  return (
    <WalletListHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      walletListUsecase={walletListUsecase}
    />
  );
}
