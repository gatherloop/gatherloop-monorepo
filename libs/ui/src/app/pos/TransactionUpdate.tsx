import {
  ApiAuthRepository,
  ApiCouponRepository,
  ApiProductRepository,
  ApiTransactionRepository,
  ApiVariantRepository,
  ApiWalletRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  CouponListParams,
  CouponListUsecase,
  TransactionItemSelectParams,
  TransactionItemSelectUsecase,
  TransactionPayParams,
  TransactionPayUsecase,
  TransactionUpdateParams,
  TransactionUpdateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { TransactionUpdateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type TransactionUpdateProps = {
  transactionUpdateParams: TransactionUpdateParams;
  transactionItemSelectParams: TransactionItemSelectParams;
  transactionPayParams: TransactionPayParams;
  couponListParams: CouponListParams;
};

export function TransactionUpdate({
  transactionUpdateParams,
  transactionItemSelectParams,
  transactionPayParams,
  couponListParams,
}: TransactionUpdateProps) {
  const client = new QueryClient();
  const walletRepository = new ApiWalletRepository(client);
  const transactionRepository = new ApiTransactionRepository(client);
  const authRepository = new ApiAuthRepository();
  const variantRepository = new ApiVariantRepository(client);
  const productRepository = new ApiProductRepository(client);
  const couponRepository = new ApiCouponRepository(client);

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const transactionUpdateUsecase = new TransactionUpdateUsecase(
    transactionRepository,
    transactionUpdateParams
  );
  const transactionPayUsecase = new TransactionPayUsecase(
    transactionRepository,
    walletRepository,
    transactionPayParams
  );
  const transactionItemSelectUsecase = new TransactionItemSelectUsecase(
    productRepository,
    variantRepository,
    { ...transactionItemSelectParams, saleType: 'purchase' }
  );
  const couponListUsecase = new CouponListUsecase(
    couponRepository,
    couponListParams
  );

  return (
    <TransactionUpdateHandler
      transactionUpdateUsecase={transactionUpdateUsecase}
      transactionItemSelectUsecase={transactionItemSelectUsecase}
      transactionPayUsecase={transactionPayUsecase}
      couponListUsecase={couponListUsecase}
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
    />
  );
}
