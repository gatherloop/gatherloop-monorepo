import { ApiAuthRepository, ApiStockCheckRepository, ApiProfileRepository } from '../../data';
import { AuthLogoutUsecase, StockCheckUpdateUsecase, StockCheckUpdateParams, ProfileFindUsecase } from '../../domain';
import { StockCheckUpdateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type StockCheckUpdateProps = {
  stockCheckUpdateParams: StockCheckUpdateParams;
};

export function StockCheckUpdate({ stockCheckUpdateParams }: StockCheckUpdateProps) {
  const client = new QueryClient();
  const stockCheckRepository = new ApiStockCheckRepository(client);
  const authRepository = new ApiAuthRepository();

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const stockCheckUpdateUsecase = new StockCheckUpdateUsecase(
    stockCheckRepository,
    stockCheckUpdateParams
  );

  return (
    <StockCheckUpdateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      stockCheckUpdateUsecase={stockCheckUpdateUsecase}
    />
  );
}
