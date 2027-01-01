import { useRouter } from 'solito/router';
import {
  AuthLogoutUsecase,
  RentalDeleteUsecase,
  RentalListUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import { RentalListScreen, RentalListScreenProps } from '../../views/screens/pos/RentalListScreen';
import { match, P } from 'ts-pattern';
import { useEffect } from 'react';
import { useToastController } from '@tamagui/toast';
import { useUsecase, useAuthLogout, useRentalList, useCurrentProfile, usePermission } from '../hooks';

export type RentalListHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  rentalListUsecase: RentalListUsecase;
  rentalDeleteUsecase: RentalDeleteUsecase;
};

export const RentalListHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  rentalListUsecase,
  rentalDeleteUsecase,
}: RentalListHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const can = usePermission();
  const rentalList = useRentalList(rentalListUsecase);
  const rentalDelete = useUsecase(rentalDeleteUsecase);
  const router = useRouter();
  const toast = useToastController();

  useEffect(() => {
    match(rentalDelete.state)
      .with({ type: 'deletingSuccess' }, () => {
        toast.show('Delete Rental Success');
        rentalList.dispatch({ type: 'FETCH' });
      })
      .with({ type: 'deletingError' }, () => {
        toast.show('Delete Rental Error');
      })
      .otherwise(() => {
        // noop
      });
  }, [rentalDelete.state, rentalList, toast]);

  return (
    <RentalListScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      onDeleteMenuPress={
        can('rental.delete')
          ? (rental) =>
            rentalDelete.dispatch({
              type: 'SHOW_CONFIRMATION',
              rentalId: rental.id,
            })
          : undefined
      }
      isCheckoutButtonShown={can('rental.checkout')}
      onEmptyActionPress={
        can('rental.checkin')
          ? () => router.push('/rentals/checkin')
          : undefined
      }
      onRetryButtonPress={() => rentalList.dispatch({ type: 'FETCH' })}
      isRevalidating={rentalList.state.type === 'revalidating'}
      isChangingParams={rentalList.state.type === 'changingParams'}
      variant={match(rentalList.state)
        .returnType<RentalListScreenProps['variant']>()
        .with({ type: P.union('idle', 'loading') }, () => ({
          type: 'loading',
        }))
        .with(
          { type: P.union('changingParams', 'loaded', 'revalidating') },
          () => ({ type: 'loaded' })
        )
        .with({ type: 'error' }, () => ({ type: 'error' }))
        .exhaustive()}
      rentals={rentalList.state.rentals}
      searchValue={rentalList.state.query}
      onSearchValueChange={(query) =>
        rentalList.dispatch({
          type: 'CHANGE_PARAMS',
          query,
          page: 1,
          fetchDebounceDelay: 600,
        })
      }
      checkoutStatus={rentalList.state.checkoutStatus}
      onCheckoutStatusChange={(checkoutStatus) =>
        rentalList.dispatch({
          type: 'CHANGE_PARAMS',
          checkoutStatus,
          page: 1,
          fetchDebounceDelay: 600,
        })
      }
      currentPage={rentalList.state.page}
      onPageChange={(page: number) =>
        rentalList.dispatch({ type: 'CHANGE_PARAMS', page })
      }
      totalItem={rentalList.state.totalItem}
      itemPerPage={rentalList.state.itemPerPage}
      isDeleteModalOpen={match(rentalDelete.state.type)
        .with(
          P.union('shown', 'deleting', 'deletingError', 'deletingSuccess'),
          () => true
        )
        .otherwise(() => false)}
      isDeleteButtonDisabled={rentalDelete.state.type === 'deleting'}
      onDeleteCancel={() =>
        rentalDelete.dispatch({ type: 'HIDE_CONFIRMATION' })
      }
      onDeleteConfirm={() => rentalDelete.dispatch({ type: 'DELETE' })}
    />
  );
};
