import {
  ApiAuthRepository,
  ApiRoleRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  RoleCreateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { RoleCreateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export function RoleCreate() {
  const client = new QueryClient();
  const authRepository = new ApiAuthRepository();
  const roleRepository = new ApiRoleRepository(client);

  const roleCreateUsecase = new RoleCreateUsecase(roleRepository);
  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );

  return (
    <RoleCreateHandler
      roleCreateUsecase={roleCreateUsecase}
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
    />
  );
}
