import { useRouter } from 'solito/router';
import {
  AuthLogoutUsecase,
  Coupon,
  CouponDeleteUsecase,
  CouponListUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import { CouponListScreen, CouponListScreenProps } from '../../views/screens/pos/CouponListScreen';
import { match, P } from 'ts-pattern';
import { useEffect } from 'react';
import { useToastController } from '@tamagui/toast';
import { useUsecase, useAuthLogout, useCouponList, useCurrentProfile, usePermission } from '../hooks';

export type CouponListHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  couponListUsecase: CouponListUsecase;
  couponDeleteUsecase: CouponDeleteUsecase;
};

export const CouponListHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  couponListUsecase,
  couponDeleteUsecase,
}: CouponListHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const can = usePermission();
  const couponList = useCouponList(couponListUsecase);
  const couponDelete = useUsecase(couponDeleteUsecase);
  const router = useRouter();
  const toast = useToastController();

  useEffect(() => {
    match(couponDelete.state)
      .with({ type: 'deletingSuccess' }, () => {
        toast.show('Delete Coupon Success');
        couponList.dispatch({ type: 'FETCH' });
      })
      .with({ type: 'deletingError' }, () => {
        toast.show('Delete Coupon Error');
      })
      .otherwise(() => {
        // noop
      });
  }, [couponDelete.state, couponList, toast]);

  return (
    <CouponListScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      onEditMenuPress={
        can('coupon.update')
          ? (coupon: Coupon) => router.push(`/coupons/${coupon.id}`)
          : undefined
      }
      onItemPress={
        can('coupon.update')
          ? (coupon: Coupon) => router.push(`/coupons/${coupon.id}`)
          : undefined
      }
      onDeleteMenuPress={
        can('coupon.delete')
          ? (coupon: Coupon) =>
            couponDelete.dispatch({
              type: 'SHOW_CONFIRMATION',
              couponId: coupon.id,
            })
          : undefined
      }
      onEmptyActionPress={
        can('coupon.create')
          ? () => router.push('/coupons/create')
          : undefined
      }
      onRetryButtonPress={() => couponList.dispatch({ type: 'FETCH' })}
      isRevalidating={couponList.state.type === 'revalidating'}
      variant={match(couponList.state)
        .returnType<CouponListScreenProps['variant']>()
        .with({ type: P.union('idle', 'loading') }, () => ({ type: 'loading' }))
        .with({ type: P.union('loaded', 'revalidating') }, ({ coupons }) => ({
          type: coupons.length > 0 ? 'loaded' : 'empty',
          coupons,
        }))
        .with({ type: 'error' }, () => ({ type: 'error' }))
        .exhaustive()}
      isDeleteModalOpen={match(couponDelete.state.type)
        .with(
          P.union('shown', 'deleting', 'deletingError', 'deletingSuccess'),
          () => true
        )
        .otherwise(() => false)}
      isDeleteButtonDisabled={couponDelete.state.type === 'deleting'}
      onDeleteCancel={() =>
        couponDelete.dispatch({ type: 'HIDE_CONFIRMATION' })
      }
      onDeleteConfirm={() => couponDelete.dispatch({ type: 'DELETE' })}
    />
  );
};
