import {
  ApiAuthRepository,
  ApiBudgetRepository,
  ApiExpenseRepository,
  ApiTransactionRepository,
  InMemoryTransactionStatisticListQueryRepository,
  UrlExpenseStatisticListQueryRepository,
  UrlTransactionStatisticListQueryRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  BudgetListParams,
  BudgetListUsecase,
  ExpenseStatisticListParams,
  ExpenseStatisticListUsecase,
  TransactionStatisticListParams,
  TransactionStatisticListUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { DashboardHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type DashboardAppProps = {
  transactionStatisticListParams: TransactionStatisticListParams;
  expenseStatisticListParams?: ExpenseStatisticListParams;
  expenseRevenueStatisticListParams?: TransactionStatisticListParams;
  budgetListParams?: BudgetListParams;
};

export function DashboardApp({
  transactionStatisticListParams,
  expenseStatisticListParams = { expenseStatistics: [] },
  expenseRevenueStatisticListParams = { transactionStatistics: [] },
  budgetListParams = { budgets: [] },
}: DashboardAppProps) {
  const client = new QueryClient();
  const transactionRepository = new ApiTransactionRepository(client);
  const transactionStatisticListQueryRepository =
    new UrlTransactionStatisticListQueryRepository();
  const expenseRepository = new ApiExpenseRepository(client);
  const expenseStatisticListQueryRepository =
    new UrlExpenseStatisticListQueryRepository();
  const budgetRepository = new ApiBudgetRepository(client);
  const authRepository = new ApiAuthRepository();

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const transactionStatisticListUsecase = new TransactionStatisticListUsecase(
    transactionRepository,
    transactionStatisticListQueryRepository,
    transactionStatisticListParams
  );
  const expenseStatisticListUsecase = new ExpenseStatisticListUsecase(
    expenseRepository,
    expenseStatisticListQueryRepository,
    expenseStatisticListParams
  );
  const expenseRevenueStatisticListUsecase = new TransactionStatisticListUsecase(
    transactionRepository,
    new InMemoryTransactionStatisticListQueryRepository(),
    expenseRevenueStatisticListParams
  );
  const budgetListUsecase = new BudgetListUsecase(
    budgetRepository,
    budgetListParams
  );

  return (
    <DashboardHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      transactionStatisticListUsecase={transactionStatisticListUsecase}
      expenseStatisticListUsecase={expenseStatisticListUsecase}
      expenseRevenueStatisticListUsecase={expenseRevenueStatisticListUsecase}
      budgetListUsecase={budgetListUsecase}
    />
  );
}
