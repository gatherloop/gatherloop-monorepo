import { useToastController } from '@tamagui/toast';
import { useEffect } from 'react';
import { useRouter } from 'solito/router';
import { match, P } from 'ts-pattern';
import {
  AuthLogoutUsecase,
  ProfileFindUsecase,
  RoleDeleteUsecase,
  RoleListUsecase,
} from '../../../domain';
import {
  RoleListScreen,
  RoleListScreenProps,
} from '../../views/screens/pos/RoleListScreen';
import {
  useAuthLogout,
  useCurrentProfile,
  useRoleList,
  useUsecase,
} from '../hooks';

export type RoleListHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  roleListUsecase: RoleListUsecase;
  roleDeleteUsecase: RoleDeleteUsecase;
};

export const RoleListHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  roleListUsecase,
  roleDeleteUsecase,
}: RoleListHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const roleList = useRoleList(roleListUsecase);
  const roleDelete = useUsecase(roleDeleteUsecase);
  const router = useRouter();
  const toast = useToastController();

  useEffect(() => {
    match(roleDelete.state)
      .with({ type: 'deletingSuccess' }, () => {
        toast.show('Delete Role Success');
        roleList.dispatch({ type: 'FETCH' });
      })
      .with({ type: 'deletingError' }, ({ errorMessage }) => {
        toast.show(errorMessage ?? 'Delete Role Error');
      })
      .otherwise(() => {
        // noop
      });
  }, [roleDelete.state, roleList, toast]);

  return (
    <RoleListScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      onEditMenuPress={(role) => router.push(`/roles/${role.id}`)}
      onItemPress={(role) => router.push(`/roles/${role.id}`)}
      onDeleteMenuPress={(role) =>
        roleDelete.dispatch({ type: 'SHOW_CONFIRMATION', roleId: role.id })
      }
      onEmptyActionPress={() => router.push('/roles/create')}
      onRetryButtonPress={() => roleList.dispatch({ type: 'FETCH' })}
      isRevalidating={roleList.state.type === 'revalidating'}
      variant={match(roleList.state)
        .returnType<RoleListScreenProps['variant']>()
        .with({ type: P.union('idle', 'loading') }, () => ({ type: 'loading' }))
        .with({ type: P.union('loaded', 'revalidating') }, ({ roles }) =>
          roles.length > 0 ? { type: 'loaded', items: roles } : { type: 'empty' }
        )
        .with({ type: 'error' }, () => ({ type: 'error' }))
        .exhaustive()}
      isDeleteModalOpen={roleDelete.state.type !== 'hidden'}
      isDeleteButtonDisabled={roleDelete.state.type === 'deleting'}
      onDeleteCancel={() => roleDelete.dispatch({ type: 'HIDE_CONFIRMATION' })}
      onDeleteConfirm={() => roleDelete.dispatch({ type: 'DELETE' })}
    />
  );
};
