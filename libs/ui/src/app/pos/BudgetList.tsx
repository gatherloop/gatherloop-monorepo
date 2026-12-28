import {
  ApiAuthRepository,
  ApiBudgetRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  BudgetListParams,
  BudgetListUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { BudgetListHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type BudgetListProps = {
  budgetListParams: BudgetListParams;
};

export function BudgetList({ budgetListParams }: BudgetListProps) {
  const client = new QueryClient();
  const authRepository = new ApiAuthRepository();
  const budgetRepository = new ApiBudgetRepository(client);

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const budgetListUsecase = new BudgetListUsecase(
    budgetRepository,
    budgetListParams
  );

  return (
    <BudgetListHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      budgetListUsecase={budgetListUsecase}
    />
  );
}
