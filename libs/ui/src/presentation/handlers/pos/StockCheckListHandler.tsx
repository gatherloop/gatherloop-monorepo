import { useRouter } from 'solito/router';
import {
  AuthLogoutUsecase,
  StockCheck,
  StockCheckDeleteUsecase,
  StockCheckListUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import { StockCheckListScreen, StockCheckListScreenProps } from '../../views/screens/pos/StockCheckListScreen';
import { match, P } from 'ts-pattern';
import { useCallback, useEffect } from 'react';
import { useToastController } from '@tamagui/toast';
import { useFocusEffect } from '../../../utils';
import { useUsecase, useAuthLogout, useCurrentProfile, usePermission } from '../hooks';

export type StockCheckListHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  stockCheckListUsecase: StockCheckListUsecase;
  stockCheckDeleteUsecase: StockCheckDeleteUsecase;
};

export const StockCheckListHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  stockCheckListUsecase,
  stockCheckDeleteUsecase,
}: StockCheckListHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const can = usePermission();
  const stockCheckList = useUsecase(stockCheckListUsecase);
  const stockCheckDelete = useUsecase(stockCheckDeleteUsecase);
  const router = useRouter();
  const toast = useToastController();

  useFocusEffect(
    useCallback(() => {
      stockCheckList.dispatch({ type: 'FETCH' });
    }, [stockCheckList.dispatch])
  );

  useEffect(() => {
    match(stockCheckDelete.state)
      .with({ type: 'deletingSuccess' }, () => {
        toast.show('Delete Stock Check Success');
        stockCheckList.dispatch({ type: 'FETCH' });
      })
      .with({ type: 'deletingError' }, () => {
        toast.show('Delete Stock Check Error');
      })
      .otherwise(() => {
        // noop
      });
  }, [stockCheckDelete.state, stockCheckList, toast]);

  return (
    <StockCheckListScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      onViewMenuPress={
        can('stock_check.update')
          ? (stockCheck: StockCheck) =>
            router.push(`/stock-checks/${stockCheck.id}/edit`)
          : undefined
      }
      onEditMenuPress={
        can('stock_check.update')
          ? (stockCheck: StockCheck) =>
            router.push(`/stock-checks/${stockCheck.id}/edit`)
          : undefined
      }
      onDeleteMenuPress={
        can('stock_check.delete')
          ? (stockCheck: StockCheck) =>
            stockCheckDelete.dispatch({
              type: 'SHOW_CONFIRMATION',
              stockCheckId: stockCheck.id,
            })
          : undefined
      }
      onViewPurchaseListMenuPress={(stockCheck: StockCheck) =>
        router.push(`/stock-checks/${stockCheck.id}/purchase-list`)
      }
      onEmptyActionPress={
        can('stock_check.create')
          ? () => router.push('/stock-checks/create')
          : undefined
      }
      onRetryButtonPress={() => stockCheckList.dispatch({ type: 'FETCH' })}
      isRevalidating={stockCheckList.state.type === 'revalidating'}
      variant={match(stockCheckList.state)
        .returnType<StockCheckListScreenProps['variant']>()
        .with({ type: P.union('idle', 'loading') }, () => ({ type: 'loading' }))
        .with(
          { type: P.union('changingParams', 'loaded', 'revalidating') },
          ({ stockChecks }) => ({
            type: stockChecks.length > 0 ? 'loaded' : 'empty',
            items: stockChecks,
          })
        )
        .with({ type: 'error' }, () => ({ type: 'error' }))
        .exhaustive()}
      currentPage={stockCheckList.state.page}
      onPageChange={(page: number) =>
        stockCheckList.dispatch({ type: 'CHANGE_PARAMS', page })
      }
      totalItem={stockCheckList.state.totalItem}
      itemPerPage={stockCheckList.state.itemPerPage}
      isDeleteModalOpen={match(stockCheckDelete.state.type)
        .with(
          P.union('shown', 'deleting', 'deletingError', 'deletingSuccess'),
          () => true
        )
        .otherwise(() => false)}
      isDeleteButtonDisabled={stockCheckDelete.state.type === 'deleting'}
      onDeleteCancel={() =>
        stockCheckDelete.dispatch({ type: 'HIDE_CONFIRMATION' })
      }
      onDeleteConfirm={() => stockCheckDelete.dispatch({ type: 'DELETE' })}
    />
  );
};
