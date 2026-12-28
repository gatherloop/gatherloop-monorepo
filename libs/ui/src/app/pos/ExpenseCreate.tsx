import {
  ApiAuthRepository,
  ApiBudgetRepository,
  ApiExpenseRepository,
  ApiWalletRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  ExpenseCreateParams,
  ExpenseCreateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { ExpenseCreateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type ExpenseCreateProps = {
  expenseCreateParams: ExpenseCreateParams;
};

export function ExpenseCreate({ expenseCreateParams }: ExpenseCreateProps) {
  const client = new QueryClient();
  const expenseRepository = new ApiExpenseRepository(client);
  const budgetRepository = new ApiBudgetRepository(client);
  const walletRepository = new ApiWalletRepository(client);
  const authRepository = new ApiAuthRepository();

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const expenseCreateUsecase = new ExpenseCreateUsecase(
    expenseRepository,
    budgetRepository,
    walletRepository,
    expenseCreateParams
  );

  return (
    <ExpenseCreateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      expenseCreateUsecase={expenseCreateUsecase}
    />
  );
}
