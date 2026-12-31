import {
  ApiAuthRepository,
  ApiRoleRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  RoleDeleteUsecase,
  RoleListParams,
  RoleListUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { RoleListHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type RoleListProps = {
  roleListParams: RoleListParams;
};

export function RoleList({ roleListParams }: RoleListProps) {
  const client = new QueryClient();
  const authRepository = new ApiAuthRepository();
  const roleRepository = new ApiRoleRepository(client);

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const roleListUsecase = new RoleListUsecase(
    roleRepository,
    roleListParams
  );
  const roleDeleteUsecase = new RoleDeleteUsecase(roleRepository);

  return (
    <RoleListHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      roleListUsecase={roleListUsecase}
      roleDeleteUsecase={roleDeleteUsecase}
    />
  );
}
