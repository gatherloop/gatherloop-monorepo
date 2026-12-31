import { useRouter } from 'solito/router';
import { match, P } from 'ts-pattern';
import { useEffect } from 'react';
import { useToastController } from '@tamagui/toast';
import { useUsecase, useAuthLogout, useCurrentProfile } from '../hooks';
import { AuthLogoutUsecase, RoleUpdateUsecase, ProfileFindUsecase } from '../../../domain';
import {
  RoleUpdateScreen,
  RoleUpdateScreenProps,
} from '../../views/screens/pos/RoleUpdateScreen';

export type RoleUpdateHandlerProps = {
  roleUpdateUsecase: RoleUpdateUsecase;
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
};

export const RoleUpdateHandler = ({
  roleUpdateUsecase,
  authLogoutUsecase,
  profileFindUsecase,
}: RoleUpdateHandlerProps) => {
  const router = useRouter();
  const roleUpdate = useUsecase(roleUpdateUsecase);
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const toast = useToastController();

  useEffect(() => {
    if (roleUpdate.state.type === 'submitSuccess') {
      toast.show('Update Role Success');
      router.push('/roles');
    } else if (roleUpdate.state.type === 'submitError') {
      toast.show('Update Role Error');
    }
  }, [roleUpdate.state.type, toast, router]);

  return (
    <RoleUpdateScreen
      defaultValues={roleUpdate.state.values}
      onSubmit={(values) =>
        roleUpdate.dispatch({ type: 'SUBMIT', values })
      }
      isSubmitDisabled={
        roleUpdate.state.type === 'submitting' ||
        roleUpdate.state.type === 'submitSuccess'
      }
      isSubmitting={roleUpdate.state.type === 'submitting'}
      serverError={
        roleUpdate.state.type === 'submitError'
          ? roleUpdate.state.errorMessage ?? undefined
          : undefined
      }
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
      variant={match(roleUpdate.state)
        .returnType<RoleUpdateScreenProps['variant']>()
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
          ({ isLocked }) => ({
            type: isLocked ? 'locked' : 'loaded',
          })
        )
        .with({ type: 'error' }, () => ({
          type: 'error',
          onRetryButtonPress: () => roleUpdate.dispatch({ type: 'FETCH' }),
        }))
        .exhaustive()}
    />
  );
};
