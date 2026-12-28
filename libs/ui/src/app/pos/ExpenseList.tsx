import {
  ApiAuthRepository,
  ApiBudgetRepository,
  ApiExpenseRepository,
  ApiWalletRepository,
  UrlExpenseListQueryRepository,
  ApiProfileRepository,
} from '../../data';
import {
  ExpenseListUsecase,
  ExpenseDeleteUsecase,
  AuthLogoutUsecase,
  ExpenseListParams,
  ProfileFindUsecase,
} from '../../domain';
import { ExpenseListHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type ExpenseListProps = {
  expenseListParams: ExpenseListParams;
};

export function ExpenseList({ expenseListParams }: ExpenseListProps) {
  const client = new QueryClient();
  const expenseRepository = new ApiExpenseRepository(client);
  const expenseListQueryRepository = new UrlExpenseListQueryRepository();
  const walletRepository = new ApiWalletRepository(client);
  const budgetRepository = new ApiBudgetRepository(client);
  const authRepository = new ApiAuthRepository();

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const expenseDeleteUsecase = new ExpenseDeleteUsecase(expenseRepository);
  const expenseListUsecase = new ExpenseListUsecase(
    expenseRepository,
    expenseListQueryRepository,
    walletRepository,
    budgetRepository,
    expenseListParams
  );

  return (
    <ExpenseListHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      expenseListUsecase={expenseListUsecase}
      expenseDeleteUsecase={expenseDeleteUsecase}
    />
  );
}
