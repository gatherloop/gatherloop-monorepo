import {
  ApiAuthRepository,
  ApiUserRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  UserDeactivateUsecase,
  UserListParams,
  UserListUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { UserListHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type UserListProps = {
  userListParams: UserListParams;
};

export function UserList({ userListParams }: UserListProps) {
  const client = new QueryClient();
  const authRepository = new ApiAuthRepository();
  const userRepository = new ApiUserRepository(client);

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const userListUsecase = new UserListUsecase(userRepository, userListParams);
  const userDeactivateUsecase = new UserDeactivateUsecase(userRepository);

  return (
    <UserListHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      userListUsecase={userListUsecase}
      userDeactivateUsecase={userDeactivateUsecase}
    />
  );
}
