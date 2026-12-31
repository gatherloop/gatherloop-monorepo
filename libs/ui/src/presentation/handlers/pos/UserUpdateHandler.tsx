import { useToastController } from '@tamagui/toast';
import { useEffect } from 'react';
import { useRouter } from 'solito/router';
import { match, P } from 'ts-pattern';
import {
  AuthLogoutUsecase,
  ProfileFindUsecase,
  UserPasswordResetUsecase,
  UserUpdateUsecase,
} from '../../../domain';
import {
  UserUpdateScreen,
  UserUpdateScreenProps,
} from '../../views/screens/pos/UserUpdateScreen';
import { useAuthLogout, useCurrentProfile, useUsecase } from '../hooks';

type UserFormVariant = UserUpdateScreenProps['userForm']['variant'];

export type UserUpdateHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  userUpdateUsecase: UserUpdateUsecase;
  userPasswordResetUsecase: UserPasswordResetUsecase;
};

export const UserUpdateHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  userUpdateUsecase,
  userPasswordResetUsecase,
}: UserUpdateHandlerProps) => {
  const router = useRouter();
  const toast = useToastController();
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const userUpdate = useUsecase(userUpdateUsecase);
  const passwordReset = useUsecase(userPasswordResetUsecase);

  useEffect(() => {
    if (userUpdate.state.type === 'submitSuccess') {
      toast.show('Update User Success');
      router.push('/users');
    } else if (userUpdate.state.type === 'submitError') {
      toast.show('Update User Error');
    }
  }, [userUpdate.state.type, toast, router]);

  useEffect(() => {
    if (passwordReset.state.type === 'submitSuccess') {
      toast.show('Reset Password Success');
      router.push('/users');
    } else if (passwordReset.state.type === 'submitError') {
      toast.show('Reset Password Error');
    }
  }, [passwordReset.state.type, toast, router]);

  return (
    <UserUpdateScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      userForm={{
        variant: match(userUpdate.state)
          .returnType<UserFormVariant>()
          .with({ type: P.union('idle', 'loading') }, () => ({
            type: 'loading',
          }))
          .with({ type: 'error' }, () => ({
            type: 'error',
            onRetryButtonPress: () => userUpdate.dispatch({ type: 'FETCH' }),
          }))
          .otherwise(() => ({ type: 'loaded' })),
        defaultValues: userUpdate.state.values,
        roleSelectOptions: userUpdate.state.roles.map(({ id, name }) => ({
          label: name,
          value: id,
        })),
        onSubmit: (values) => userUpdate.dispatch({ type: 'SUBMIT', values }),
        isSubmitDisabled:
          userUpdate.state.type === 'submitting' ||
          userUpdate.state.type === 'submitSuccess',
        isSubmitting: userUpdate.state.type === 'submitting',
        serverError: userUpdate.state.errorMessage ?? undefined,
      }}
      passwordForm={{
        defaultValues: passwordReset.state.values,
        onSubmit: (values) =>
          passwordReset.dispatch({ type: 'SUBMIT', values }),
        isSubmitDisabled:
          passwordReset.state.type === 'submitting' ||
          passwordReset.state.type === 'submitSuccess',
        isSubmitting: passwordReset.state.type === 'submitting',
        serverError: passwordReset.state.errorMessage ?? undefined,
      }}
    />
  );
};
