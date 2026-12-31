import { useRouter } from 'solito/router';
import { useEffect } from 'react';
import { useToastController } from '@tamagui/toast';
import { useUsecase, useAuthLogout, useCurrentProfile } from '../hooks';
import { AuthLogoutUsecase, RoleCreateUsecase, ProfileFindUsecase } from '../../../domain';
import { RoleCreateScreen } from '../../views/screens/pos/RoleCreateScreen';

export type RoleCreateHandlerProps = {
  roleCreateUsecase: RoleCreateUsecase;
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
};

export const RoleCreateHandler = ({
  roleCreateUsecase,
  authLogoutUsecase,
  profileFindUsecase,
}: RoleCreateHandlerProps) => {
  const router = useRouter();
  const roleCreate = useUsecase(roleCreateUsecase);
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const toast = useToastController();

  useEffect(() => {
    if (roleCreate.state.type === 'submitSuccess') {
      toast.show('Create Role Success');
      router.push('/roles');
    } else if (roleCreate.state.type === 'submitError') {
      toast.show('Create Role Error');
    }
  }, [roleCreate.state.type, toast, router]);

  return (
    <RoleCreateScreen
      defaultValues={roleCreate.state.values}
      onSubmit={(values) =>
        roleCreate.dispatch({ type: 'SUBMIT', values })
      }
      isSubmitDisabled={
        roleCreate.state.type === 'submitting' ||
        roleCreate.state.type === 'submitSuccess'
      }
      isSubmitting={roleCreate.state.type === 'submitting'}
      serverError={
        roleCreate.state.type === 'submitError'
          ? roleCreate.state.errorMessage ?? undefined
          : undefined
      }
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
    />
  );
};
