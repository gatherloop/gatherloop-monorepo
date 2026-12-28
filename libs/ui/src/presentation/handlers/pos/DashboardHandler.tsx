import { useAuthLogout, useCurrentProfile } from '../hooks';
import {
  AuthLogoutUsecase,
  BudgetListUsecase,
  ExpenseStatisticListUsecase,
  TransactionStatisticListUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import { DashboardScreen } from '../../views/screens/pos/DashboardScreen';
import { TransactionStatisticHandler } from './TransactionStatisticHandler';
import { ExpenseStatisticHandler } from './ExpenseStatisticHandler';

export type DashboardHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  transactionStatisticListUsecase: TransactionStatisticListUsecase;
  expenseStatisticListUsecase: ExpenseStatisticListUsecase;
  expenseRevenueStatisticListUsecase: TransactionStatisticListUsecase;
  budgetListUsecase: BudgetListUsecase;
};

export const DashboardHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  transactionStatisticListUsecase,
  expenseStatisticListUsecase,
  expenseRevenueStatisticListUsecase,
  budgetListUsecase,
}: DashboardHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);

  return (
    <DashboardScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
    >
      <TransactionStatisticHandler
        transactionStatisticListUsecase={transactionStatisticListUsecase}
      />
      <ExpenseStatisticHandler
        expenseStatisticListUsecase={expenseStatisticListUsecase}
        transactionStatisticListUsecase={expenseRevenueStatisticListUsecase}
        budgetListUsecase={budgetListUsecase}
      />
    </DashboardScreen>
  );
};
