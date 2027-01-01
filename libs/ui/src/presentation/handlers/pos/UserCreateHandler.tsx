import { useToastController } from '@tamagui/toast';
import { useEffect } from 'react';
import { useRouter } from 'solito/router';
import { match, P } from 'ts-pattern';
import {
  AuthLogoutUsecase,
  ProfileFindUsecase,
  UserCreateUsecase,
} from '../../../domain';
import {
  UserCreateScreen,
  UserCreateScreenProps,
} from '../../views/screens/pos/UserCreateScreen';
import { useAuthLogout, useCurrentProfile, useUsecase } from '../hooks';

type UserFormVariant = UserCreateScreenProps['variant'];

export type UserCreateHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  userCreateUsecase: UserCreateUsecase;
};

export const UserCreateHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  userCreateUsecase,
}: UserCreateHandlerProps) => {
  const router = useRouter();
  const toast = useToastController();
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const userCreate = useUsecase(userCreateUsecase);

  useEffect(() => {
    if (userCreate.state.type === 'submitSuccess') {
      toast.show('Create User Success');
      router.push('/users');
    } else if (userCreate.state.type === 'submitError') {
      toast.show('Create User Error');
    }
  }, [userCreate.state.type, toast, router]);

  return (
    <UserCreateScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      variant={match(userCreate.state)
        .returnType<UserFormVariant>()
        .with({ type: P.union('idle', 'loading') }, () => ({ type: 'loading' }))
        .with({ type: 'error' }, () => ({
          type: 'error',
          onRetryButtonPress: () => userCreate.dispatch({ type: 'FETCH' }),
        }))
        .otherwise(() => ({ type: 'loaded' }))}
      defaultValues={userCreate.state.values}
      roleSelectOptions={userCreate.state.roles.map(({ id, name }) => ({
        label: name,
        value: id,
      }))}
      onSubmit={(values) => userCreate.dispatch({ type: 'SUBMIT', values })}
      isSubmitDisabled={
        userCreate.state.type === 'submitting' ||
        userCreate.state.type === 'submitSuccess'
      }
      isSubmitting={userCreate.state.type === 'submitting'}
      serverError={userCreate.state.errorMessage ?? undefined}
    />
  );
};
