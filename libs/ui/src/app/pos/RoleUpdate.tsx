import {
  ApiAuthRepository,
  ApiRoleRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  RoleUpdateParams,
  RoleUpdateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { RoleUpdateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type RoleUpdateProps = {
  roleUpdateParams: RoleUpdateParams;
};

export function RoleUpdate({ roleUpdateParams }: RoleUpdateProps) {
  const client = new QueryClient();
  const authRepository = new ApiAuthRepository();
  const roleRepository = new ApiRoleRepository(client);

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const roleUpdateUsecase = new RoleUpdateUsecase(
    roleRepository,
    roleUpdateParams
  );

  return (
    <RoleUpdateHandler
      roleUpdateUsecase={roleUpdateUsecase}
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
    />
  );
}
