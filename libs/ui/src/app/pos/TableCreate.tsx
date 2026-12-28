import {
  ApiAuthRepository,
  ApiTableRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  TableCreateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { TableCreateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export function TableCreate() {
  const client = new QueryClient();
  const tableRepository = new ApiTableRepository(client);
  const authRepository = new ApiAuthRepository();

  const tableCreateUsecase = new TableCreateUsecase(tableRepository);
  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );

  return (
    <TableCreateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      tableCreateUsecase={tableCreateUsecase}
    />
  );
}
