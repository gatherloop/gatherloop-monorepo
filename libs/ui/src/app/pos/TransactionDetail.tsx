import {
  ApiAuthRepository,
  ApiTransactionRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  TransactionCompleteUsecase,
  TransactionDetailParams,
  TransactionDetailUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { TransactionDetailHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type TransactionDetailProps = {
  transactionDetailParams: TransactionDetailParams;
};

export function TransactionDetail({
  transactionDetailParams,
}: TransactionDetailProps) {
  const client = new QueryClient();
  const transactionRepository = new ApiTransactionRepository(client);
  const authRepository = new ApiAuthRepository();

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const transactionDetailUsecase = new TransactionDetailUsecase(
    transactionRepository,
    transactionDetailParams
  );
  const transactionCompleteUsecase = new TransactionCompleteUsecase(
    transactionRepository
  );

  return (
    <TransactionDetailHandler
      transactionDetailUsecase={transactionDetailUsecase}
      transactionCompleteUsecase={transactionCompleteUsecase}
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
    />
  );
}
