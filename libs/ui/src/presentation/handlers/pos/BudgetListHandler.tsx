import { useRouter } from 'solito/router';
import {
  AuthLogoutUsecase,
  BudgetListUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import { BudgetListScreen, BudgetListScreenProps } from '../../views/screens/pos/BudgetListScreen';
import { BudgetListItemProps } from '../../views/components';
import { match, P } from 'ts-pattern';
import {
  useAuthLogout,
  useBudgetList,
  useCurrentProfile,
  usePermission,
} from '../hooks';

export type BudgetListHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  budgetListUsecase: BudgetListUsecase;
};

export const BudgetListHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  budgetListUsecase,
}: BudgetListHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const can = usePermission();
  const budgetList = useBudgetList(budgetListUsecase);
  const router = useRouter();
  return (
    <BudgetListScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      onEditMenuPress={
        can('budget.update')
          ? (budget: BudgetListItemProps) =>
            router.push(`/budgets/${budget.id}`)
          : undefined
      }
      onItemPress={
        can('budget.update')
          ? (budget: BudgetListItemProps) =>
            router.push(`/budgets/${budget.id}`)
          : undefined
      }
      onEmptyActionPress={
        can('budget.create')
          ? () => router.push('/budgets/create')
          : undefined
      }
      onRetryButtonPress={() => budgetList.dispatch({ type: 'FETCH' })}
      isRevalidating={budgetList.state.type === 'revalidating'}
      variant={match(budgetList.state)
        .returnType<BudgetListScreenProps['variant']>()
        .with({ type: P.union('idle', 'loading') }, () => ({ type: 'loading' }))
        .with({ type: P.union('loaded', 'revalidating') }, ({ budgets }) => ({
          type: budgets.length > 0 ? 'loaded' : 'empty',
          items: budgets.map((budget) => ({
            name: budget.name,
            id: budget.id,
            percentage: budget.percentage,
          })),
        }))
        .with({ type: 'error' }, () => ({ type: 'error' }))
        .exhaustive()}
    />
  );
};
