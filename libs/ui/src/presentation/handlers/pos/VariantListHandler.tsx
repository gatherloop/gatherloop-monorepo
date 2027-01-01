import { useRouter } from 'solito/router';
import {
  AuthLogoutUsecase,
  VariantDeleteUsecase,
  VariantListUsecase,
  ProfileFindUsecase,
} from '../../../domain';
import { Variant } from '../../../domain';
import { VariantListScreen, VariantListScreenProps } from '../../views/screens/pos/VariantListScreen';
import { match, P } from 'ts-pattern';
import { useCallback, useEffect } from 'react';
import { useFocusEffect } from '../../../utils';
import { useUsecase, useAuthLogout, useVariantDelete, useCurrentProfile, usePermission } from '../hooks';

export type VariantListHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  variantListUsecase: VariantListUsecase;
  variantDeleteUsecase: VariantDeleteUsecase;
};

export const VariantListHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  variantListUsecase,
  variantDeleteUsecase,
}: VariantListHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const can = usePermission();
  const variantList = useUsecase(variantListUsecase);
  const variantDelete = useVariantDelete(variantDeleteUsecase);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      variantList.dispatch({ type: 'FETCH' });
    }, [variantList.dispatch])
  );

  useEffect(() => {
    match(variantDelete.state)
      .with({ type: 'deletingSuccess' }, () => {
        variantList.dispatch({ type: 'FETCH' });
      })
      .otherwise(() => {
        // noop
      });
  }, [variantDelete.state, variantList]);

  return (
    <VariantListScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      onEditMenuPress={
        can('product.update')
          ? (variant: Variant) =>
            router.push(`/variants/${variant.id}`)
          : undefined
      }
      onDeleteMenuPress={
        can('product.update')
          ? (variant: Variant) =>
            variantDelete.dispatch({
              type: 'SHOW_CONFIRMATION',
              variantId: variant.id,
            })
          : undefined
      }
      onItemPress={
        can('product.update')
          ? (variant: Variant) =>
            router.push(`/variants/${variant.id}`)
          : undefined
      }
      onEmptyActionPress={
        can('product.update')
          ? () => router.push('/variants/create')
          : undefined
      }
      onRetryButtonPress={() => variantList.dispatch({ type: 'FETCH' })}
      isRevalidating={variantList.state.type === 'revalidating'}
      variant={match(variantList.state)
        .returnType<VariantListScreenProps['variant']>()
        .with({ type: P.union('idle', 'loading') }, () => ({
          type: 'loading',
        }))
        .with(
          { type: P.union('changingParams', 'loaded', 'revalidating') },
          ({ variants }) => ({
            type: variants.length > 0 ? 'loaded' : 'empty',
            items: variants,
          })
        )
        .with({ type: 'error' }, () => ({ type: 'error' }))
        .exhaustive()}
      variants={variantList.state.variants}
      searchValue={variantList.state.query}
      onSearchValueChange={(query: string) =>
        variantList.dispatch({
          type: 'CHANGE_PARAMS',
          query,
          page: 1,
          fetchDebounceDelay: 600,
        })
      }
      currentPage={variantList.state.page}
      onPageChange={(page: number) =>
        variantList.dispatch({ type: 'CHANGE_PARAMS', page })
      }
      totalItem={variantList.state.totalItem}
      itemPerPage={variantList.state.itemPerPage}
      isDeleteModalOpen={match(variantDelete.state.type)
        .with(
          P.union('shown', 'deleting', 'deletingError', 'deletingSuccess'),
          () => true
        )
        .otherwise(() => false)}
      isDeleteButtonDisabled={variantDelete.state.type === 'deleting'}
      onDeleteCancel={() =>
        variantDelete.dispatch({ type: 'HIDE_CONFIRMATION' })
      }
      onDeleteConfirm={() => variantDelete.dispatch({ type: 'DELETE' })}
    />
  );
};
