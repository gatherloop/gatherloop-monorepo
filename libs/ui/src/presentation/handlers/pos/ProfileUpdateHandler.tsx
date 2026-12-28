import { AuthLogoutUsecase, ProfileUpdateUsecase } from '../../../domain';
import { match, P } from 'ts-pattern';
import { useEffect } from 'react';
import { useToastController } from '@tamagui/toast';
import { useUsecase, useAuthLogout } from '../hooks';
import {
  ProfileUpdateScreen,
  ProfileUpdateScreenProps,
} from '../../views/screens/pos/ProfileUpdateScreen';

export type ProfileUpdateHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileUpdateUsecase: ProfileUpdateUsecase;
};

export const ProfileUpdateHandler = ({
  authLogoutUsecase,
  profileUpdateUsecase,
}: ProfileUpdateHandlerProps) => {
  const profileUpdate = useUsecase(profileUpdateUsecase);
  const authLogout = useAuthLogout(authLogoutUsecase);
  const toast = useToastController();

  useEffect(() => {
    if (profileUpdate.state.type === 'submitSuccess') {
      toast.show('Update Profile Success');
    } else if (profileUpdate.state.type === 'submitError') {
      toast.show('Update Profile Error');
    }
  }, [profileUpdate.state.type, toast]);

  return (
    <ProfileUpdateScreen
      defaultValues={profileUpdate.state.values}
      onSubmit={(values) => profileUpdate.dispatch({ type: 'SUBMIT', values })}
      isSubmitDisabled={
        profileUpdate.state.type === 'submitting' ||
        profileUpdate.state.type === 'submitSuccess'
      }
      isSubmitting={profileUpdate.state.type === 'submitting'}
      serverError={
        profileUpdate.state.type === 'submitError'
          ? 'Failed to save. The username may already be taken.'
          : undefined
      }
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={profileUpdate.state.profile}
      variant={match(profileUpdate.state)
        .returnType<ProfileUpdateScreenProps['variant']>()
        .with({ type: P.union('idle', 'loading') }, () => ({
          type: 'loading',
        }))
        .with(
          {
            type: P.union(
              'loaded',
              'submitError',
              'submitSuccess',
              'submitting'
            ),
          },
          () => ({
            type: 'loaded',
          })
        )
        .with({ type: 'error' }, () => ({
          type: 'error',
          onRetryButtonPress: () => profileUpdate.dispatch({ type: 'FETCH' }),
        }))
        .exhaustive()}
    />
  );
};
