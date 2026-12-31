import { useEffect } from 'react';
import { useRouter } from 'solito/router';
import { AuthLogoutUsecase, ProfileFindUsecase } from '../../../domain';
import { useAuthLogout, useCurrentProfile } from '../hooks';
import { NoAccessScreen } from '../../views/screens/pos/NoAccessScreen';

export type NoAccessHandlerProps = {
  authLogoutUsecase: AuthLogoutUsecase;
  profileFindUsecase: ProfileFindUsecase;
  redirectTo?: string | null;
};

export const NoAccessHandler = ({
  authLogoutUsecase,
  profileFindUsecase,
  redirectTo,
}: NoAccessHandlerProps) => {
  const authLogout = useAuthLogout(authLogoutUsecase);
  const currentProfile = useCurrentProfile(profileFindUsecase);
  const router = useRouter();

  useEffect(() => {
    if (redirectTo) router.push(redirectTo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [redirectTo]);

  return (
    <NoAccessScreen
      onLogoutPress={() => authLogout.dispatch({ type: 'LOGOUT' })}
      currentProfile={currentProfile}
    />
  );
};
