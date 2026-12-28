import {
  ApiAuthRepository,
  ApiBudgetRepository,
  ApiExpenseRepository,
  ApiWalletRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  ExpenseUpdateParams,
  ExpenseUpdateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { ExpenseUpdateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type ExpenseUpdateProps = {
  expenseUpdateParams: ExpenseUpdateParams;
};

export function ExpenseUpdate({
  expenseUpdateParams,
}: ExpenseUpdateProps) {
  const client = new QueryClient();
  const expenseRepository = new ApiExpenseRepository(client);
  const budgetRepository = new ApiBudgetRepository(client);
  const walletRepository = new ApiWalletRepository(client);
  const authRepository = new ApiAuthRepository();

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const expenseUpdateUsecase = new ExpenseUpdateUsecase(
    expenseRepository,
    budgetRepository,
    walletRepository,
    expenseUpdateParams
  );

  return (
    <ExpenseUpdateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      expenseUpdateUsecase={expenseUpdateUsecase}
    />
  );
}
