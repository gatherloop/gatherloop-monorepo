import { ApiAuthRepository, ApiProfileRepository } from '../../data';
import {
  AuthLogoutUsecase,
  ProfileUpdateParams,
  ProfileUpdateUsecase,
} from '../../domain';
import { ProfileUpdateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type ProfileUpdateProps = {
  profileUpdateParams: ProfileUpdateParams;
};

export function ProfileUpdate({ profileUpdateParams }: ProfileUpdateProps) {
  const client = new QueryClient();
  const authRepository = new ApiAuthRepository();
  const profileRepository = new ApiProfileRepository(client);

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileUpdateUsecase = new ProfileUpdateUsecase(
    profileRepository,
    profileUpdateParams
  );

  return (
    <ProfileUpdateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileUpdateUsecase={profileUpdateUsecase}
    />
  );
}
