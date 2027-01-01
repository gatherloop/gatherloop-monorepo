import { useRouter } from 'solito/router';
import {
  AuthLogoutUsecase,
  Calculation,
  CalculationCompleteUsecase,
  CalculationDeleteUsecase,
  CalculationListUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import { CalculationListScreen, CalculationListScreenProps } from '../../views/screens/pos/CalculationListScreen';
import { match, P } from 'ts-pattern';
import { useCallback, useEffect } from 'react';
import { useToastController } from '@tamagui/toast';
import { useUsecase, useAuthLogout, useCurrentProfile, usePermission } from '../hooks';
import { useFocusEffect } from '../../../utils';

export type CalculationListHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  calculationListUsecase: CalculationListUsecase;
  calculationDeleteUsecase: CalculationDeleteUsecase;
  calculationCompleteUsecase: CalculationCompleteUsecase;
};

export const CalculationListHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  calculationListUsecase,
  calculationDeleteUsecase,
  calculationCompleteUsecase,
}: CalculationListHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const can = usePermission();
  const calculationList = useUsecase(calculationListUsecase);
  const calculationDelete = useUsecase(calculationDeleteUsecase);
  const calculationComplete = useUsecase(calculationCompleteUsecase);
  const router = useRouter();
  const toast = useToastController();

  useFocusEffect(
    useCallback(() => {
      calculationList.dispatch({ type: 'FETCH' });
    }, [calculationList.dispatch])
  );

  useEffect(() => {
    match(calculationDelete.state)
      .with({ type: 'deletingSuccess' }, () => {
        toast.show('Delete Calculation Success');
        calculationList.dispatch({ type: 'FETCH' });
      })
      .with({ type: 'deletingError' }, () => {
        toast.show('Delete Calculation Error');
      })
      .otherwise(() => {
        // no-op
      });
  }, [calculationDelete.state, calculationList, toast]);

  useEffect(() => {
    match(calculationComplete.state)
      .with({ type: 'completingSuccess' }, () => {
        toast.show('Complete Calculation Success');
        calculationList.dispatch({ type: 'FETCH' });
      })
      .with({ type: 'completingError' }, () => {
        toast.show('Complete Calculation Error');
      })
      .otherwise(() => {
        // no-op
      });
  }, [calculationComplete.state, calculationList, toast]);

  return (
    <CalculationListScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      onEditMenuPress={
        can('calculation.update')
          ? (calculation: Calculation) =>
            router.push(`/calculations/${calculation.id}`)
          : undefined
      }
      onItemPress={
        can('calculation.update')
          ? (calculation: Calculation) =>
            router.push(`/calculations/${calculation.id}`)
          : undefined
      }
      onDeleteMenuPress={
        can('calculation.delete')
          ? (calculation: Calculation) =>
            calculationDelete.dispatch({
              type: 'SHOW_CONFIRMATION',
              calculationId: calculation.id,
            })
          : undefined
      }
      onCompleteMenuPress={
        can('calculation.complete')
          ? (calculation: Calculation) =>
            calculationComplete.dispatch({
              type: 'SHOW_CONFIRMATION',
              calculationId: calculation.id,
            })
          : undefined
      }
      onEmptyActionPress={
        can('calculation.create')
          ? () => router.push('/calculations/create')
          : undefined
      }
      onRetryButtonPress={() => calculationList.dispatch({ type: 'FETCH' })}
      isRevalidating={calculationList.state.type === 'revalidating'}
      variant={match(calculationList.state)
        .returnType<CalculationListScreenProps['variant']>()
        .with({ type: P.union('idle', 'loading') }, () => ({ type: 'loading' }))
        .with(
          { type: P.union('loaded', 'revalidating') },
          ({ calculations }) => ({ type: 'loaded', items: calculations })
        )
        .with({ type: 'error' }, () => ({ type: 'error' }))
        .exhaustive()}
      isDeleteModalOpen={match(calculationDelete.state.type)
        .with(
          P.union('shown', 'deleting', 'deletingError', 'deletingSuccess'),
          () => true
        )
        .otherwise(() => false)}
      isDeleteButtonDisabled={
        calculationDelete.state.type === 'deleting' ||
        calculationDelete.state.type === 'deletingSuccess'
      }
      onDeleteCancel={() =>
        calculationDelete.dispatch({ type: 'HIDE_CONFIRMATION' })
      }
      onDeleteButtonConfirmPress={() =>
        calculationDelete.dispatch({ type: 'DELETE' })
      }
      isCompleteModalOpen={match(calculationComplete.state.type)
        .with(
          P.union('shown', 'completing', 'completingError', 'completingSuccess'),
          () => true
        )
        .otherwise(() => false)}
      isCompleteButtonDisabled={
        calculationComplete.state.type === 'completing' ||
        calculationComplete.state.type === 'completingSuccess'
      }
      onCompleteCancel={() =>
        calculationComplete.dispatch({ type: 'HIDE_CONFIRMATION' })
      }
      onCompleteButtonConfirmPress={() =>
        calculationComplete.dispatch({ type: 'COMPLETE' })
      }
    />
  );
};

