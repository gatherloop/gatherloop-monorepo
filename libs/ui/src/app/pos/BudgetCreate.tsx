import {
  ApiAuthRepository,
  ApiBudgetRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  BudgetCreateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { BudgetCreateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export function BudgetCreate() {
  const client = new QueryClient();
  const authRepository = new ApiAuthRepository();
  const budgetRepository = new ApiBudgetRepository(client);

  const budgetCreateUsecase = new BudgetCreateUsecase(budgetRepository);
  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );

  return (
    <BudgetCreateHandler
      budgetCreateUsecase={budgetCreateUsecase}
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
    />
  );
}
