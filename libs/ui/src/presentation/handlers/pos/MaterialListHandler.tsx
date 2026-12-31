import { useRouter } from 'solito/router';
import {
  AuthLogoutUsecase,
  Material,
  MaterialDeleteUsecase,
  MaterialListUsecase,
  MaterialStockCheckStatus,
  ProfileFindUsecase,
} from '../../../domain';
import { MaterialListScreen, MaterialListScreenProps } from '../../views/screens/pos/MaterialListScreen';
import { match, P } from 'ts-pattern';
import { useEffect } from 'react';
import { useToastController } from '@tamagui/toast';
import { useUsecase, useAuthLogout, useMaterialList, useCurrentProfile, usePermission } from '../hooks';

export type MaterialListHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  materialListUsecase: MaterialListUsecase;
  materialDeleteUsecase: MaterialDeleteUsecase;
};

export const MaterialListHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  materialListUsecase,
  materialDeleteUsecase,
}: MaterialListHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const can = usePermission();
  const materialList = useMaterialList(materialListUsecase);
  const materialDelete = useUsecase(materialDeleteUsecase);
  const router = useRouter();
  const toast = useToastController();

  useEffect(() => {
    match(materialDelete.state)
      .with({ type: 'deletingSuccess' }, () => {
        toast.show('Delete Material Success');
        materialList.dispatch({ type: 'FETCH' });
      })
      .with({ type: 'deletingError' }, () => {
        toast.show('Delete Material Error');
      })
      .otherwise(() => {
        // noop
      });
  }, [materialDelete.state, materialList, toast]);

  return (
    <MaterialListScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      onEditMenuPress={
        can('material.update')
          ? (material: Material) =>
            router.push(`/materials/${material.id}`)
          : undefined
      }
      onItemPress={
        can('material.update')
          ? (material: Material) =>
            router.push(`/materials/${material.id}`)
          : undefined
      }
      onDeleteMenuPress={
        can('material.delete')
          ? (material: Material) =>
            materialDelete.dispatch({
              type: 'SHOW_CONFIRMATION',
              materialId: material.id,
            })
          : undefined
      }
      onEmptyActionPress={
        can('material.create')
          ? () => router.push('/materials/create')
          : undefined
      }
      onRetryButtonPress={() => materialList.dispatch({ type: 'FETCH' })}
      isRevalidating={materialList.state.type === 'revalidating'}
      isChangingParams={materialList.state.type === 'changingParams'}
      variant={match(materialList.state)
        .returnType<MaterialListScreenProps['variant']>()
        .with({ type: P.union('idle', 'loading') }, () => ({ type: 'loading' }))
        .with(
          { type: P.union('changingParams', 'loaded', 'revalidating') },
          ({ materials }) => ({
            type: materials.length > 0 ? 'loaded' : 'empty',
            items: materials,
          })
        )
        .with({ type: 'error' }, () => ({ type: 'error' }))
        .exhaustive()}
      searchValue={materialList.state.query}
      onSearchValueChange={(query: string) =>
        materialList.dispatch({
          type: 'CHANGE_PARAMS',
          query,
          page: 1,
          fetchDebounceDelay: 600,
        })
      }
      onSearchClear={() =>
        materialList.dispatch({
          type: 'CHANGE_PARAMS',
          query: '',
          page: 1,
          fetchDebounceDelay: 0,
        })
      }
      stockCheckStatus={materialList.state.stockCheckStatus}
      onStockCheckStatusChange={(stockCheckStatus: MaterialStockCheckStatus) =>
        materialList.dispatch({
          type: 'CHANGE_PARAMS',
          stockCheckStatus,
          page: 1,
        })
      }
      currentPage={materialList.state.page}
      onPageChange={(page: number) =>
        materialList.dispatch({ type: 'CHANGE_PARAMS', page })
      }
      totalItem={materialList.state.totalItem}
      itemPerPage={materialList.state.itemPerPage}
      isDeleteModalOpen={match(materialDelete.state.type)
        .with(
          P.union('shown', 'deleting', 'deletingError', 'deletingSuccess'),
          () => true
        )
        .otherwise(() => false)}
      isDeleteButtonDisabled={materialDelete.state.type === 'deleting'}
      onDeleteCancel={() =>
        materialDelete.dispatch({ type: 'HIDE_CONFIRMATION' })
      }
      onDeleteConfirm={() => materialDelete.dispatch({ type: 'DELETE' })}
    />
  );
};
