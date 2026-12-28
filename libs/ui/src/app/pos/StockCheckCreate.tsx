import { ApiAuthRepository, ApiStockCheckRepository, ApiProfileRepository } from '../../data';
import { AuthLogoutUsecase, StockCheckCreateUsecase, StockCheckCreateParams, ProfileFindUsecase } from '../../domain';
import { StockCheckCreateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type StockCheckCreateProps = {
  stockCheckCreateParams: StockCheckCreateParams;
};

export function StockCheckCreate({ stockCheckCreateParams }: StockCheckCreateProps) {
  const client = new QueryClient();
  const stockCheckRepository = new ApiStockCheckRepository(client);
  const authRepository = new ApiAuthRepository();

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const stockCheckCreateUsecase = new StockCheckCreateUsecase(
    stockCheckRepository,
    stockCheckCreateParams
  );

  return (
    <StockCheckCreateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      stockCheckCreateUsecase={stockCheckCreateUsecase}
    />
  );
}
