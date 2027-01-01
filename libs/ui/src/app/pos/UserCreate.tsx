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
  UserCreateParams,
  UserCreateUsecase,
} from '../../domain';
import { UserCreateHandler } from '../../presentation';

export type UserCreateProps = {
  userCreateParams: UserCreateParams;
};

export function UserCreate({ userCreateParams }: UserCreateProps) {
  const client = new QueryClient();
  const userRepository = new ApiUserRepository(client);

  const authLogoutUsecase = new AuthLogoutUsecase(new ApiAuthRepository());
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const userCreateUsecase = new UserCreateUsecase(
    userRepository,
    new ApiRoleRepository(client),
    userCreateParams
  );

  return (
    <UserCreateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      userCreateUsecase={userCreateUsecase}
    />
  );
}
