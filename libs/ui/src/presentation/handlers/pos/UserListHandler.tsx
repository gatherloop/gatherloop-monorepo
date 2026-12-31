import { useToastController } from '@tamagui/toast';
import { useEffect } from 'react';
import { useRouter } from 'solito/router';
import { match, P } from 'ts-pattern';
import {
  AuthLogoutUsecase,
  ProfileFindUsecase,
  UserDeactivateUsecase,
  UserListUsecase,
} from '../../../domain';
import {
  UserListScreen,
  UserListScreenProps,
} from '../../views/screens/pos/UserListScreen';
import {
  useAuthLogout,
  useCurrentProfile,
  useUserList,
  useUsecase,
} from '../hooks';

export type UserListHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  userListUsecase: UserListUsecase;
  userDeactivateUsecase: UserDeactivateUsecase;
};

export const UserListHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  userListUsecase,
  userDeactivateUsecase,
}: UserListHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const userList = useUserList(userListUsecase);
  const userDeactivate = useUsecase(userDeactivateUsecase);
  const router = useRouter();
  const toast = useToastController();

  useEffect(() => {
    match(userDeactivate.state)
      .with({ type: 'deactivatingSuccess' }, () => {
        toast.show('Deactivate User Success');
        userList.dispatch({ type: 'FETCH' });
      })
      .with({ type: 'deactivatingError' }, ({ errorMessage }) => {
        toast.show(errorMessage ?? 'Deactivate User Error');
      })
      .otherwise(() => {
        // noop
      });
  }, [userDeactivate.state, userList, toast]);

  return (
    <UserListScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      onEditMenuPress={(user) => router.push(`/users/${user.id}`)}
      onItemPress={(user) => router.push(`/users/${user.id}`)}
      onDeactivateMenuPress={(user) =>
        userDeactivate.dispatch({ type: 'SHOW_CONFIRMATION', userId: user.id })
      }
      onEmptyActionPress={() => router.push('/users/create')}
      onRetryButtonPress={() => userList.dispatch({ type: 'FETCH' })}
      isRevalidating={userList.state.type === 'revalidating'}
      variant={match(userList.state)
        .returnType<UserListScreenProps['variant']>()
        .with({ type: P.union('idle', 'loading') }, () => ({ type: 'loading' }))
        .with({ type: P.union('loaded', 'revalidating') }, ({ users }) =>
          users.length > 0
            ? { type: 'loaded', items: users }
            : { type: 'empty' }
        )
        .with({ type: 'error' }, () => ({ type: 'error' }))
        .exhaustive()}
      currentUserId={currentProfile?.id ?? null}
      deactivatedUserName={
        userList.state.users.find(
          ({ id }) => id === userDeactivate.state.userId
        )?.name ?? 'User'
      }
      isDeactivateModalOpen={userDeactivate.state.type !== 'hidden'}
      isDeactivateButtonDisabled={userDeactivate.state.type === 'deactivating'}
      onDeactivateCancel={() =>
        userDeactivate.dispatch({ type: 'HIDE_CONFIRMATION' })
      }
      onDeactivateConfirm={() =>
        userDeactivate.dispatch({ type: 'DEACTIVATE' })
      }
    />
  );
};
