import { QueryClient } from '@tanstack/react-query';
import { ApiAuthRepository, ApiProfileRepository } from '../../data';
import { AuthLogoutUsecase, ProfileFindUsecase } from '../../domain';
import { NoAccessHandler } from '../../presentation';

export type NoAccessProps = {
  redirectTo?: string | null;
};

export function NoAccess({ redirectTo }: NoAccessProps) {
  const client = new QueryClient();
  const authLogoutUsecase = new AuthLogoutUsecase(new ApiAuthRepository());
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );

  return (
    <NoAccessHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      redirectTo={redirectTo}
    />
  );
}
