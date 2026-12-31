import { QueryClient } from '@tanstack/react-query';
import {
  ApiAuthRepository,
  ApiProfileRepository,
  ApiRoleRepository,
  ApiUserRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  ProfileFindUsecase,
  UserPasswordResetUsecase,
  UserUpdateParams,
  UserUpdateUsecase,
} from '../../domain';
import { UserUpdateHandler } from '../../presentation';

export type UserUpdateProps = {
  userUpdateParams: UserUpdateParams;
};

export function UserUpdate({ userUpdateParams }: UserUpdateProps) {
  const client = new QueryClient();
  const userRepository = new ApiUserRepository(client);

  const authLogoutUsecase = new AuthLogoutUsecase(new ApiAuthRepository());
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const userUpdateUsecase = new UserUpdateUsecase(
    userRepository,
    new ApiRoleRepository(client),
    userUpdateParams
  );
  const userPasswordResetUsecase = new UserPasswordResetUsecase(
    userRepository,
    { userId: userUpdateParams.userId }
  );

  return (
    <UserUpdateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      userUpdateUsecase={userUpdateUsecase}
      userPasswordResetUsecase={userPasswordResetUsecase}
    />
  );
}
