import {
  ApiAuthRepository,
  ApiTableRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  TableRegenerateCodeUsecase,
  TableUpdateParams,
  TableUpdateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { TableUpdateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type TableUpdateProps = {
  tableUpdateParams: TableUpdateParams;
};

export function TableUpdate({ tableUpdateParams }: TableUpdateProps) {
  const client = new QueryClient();
  const tableRepository = new ApiTableRepository(client);
  const authRepository = new ApiAuthRepository();

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const tableUpdateUsecase = new TableUpdateUsecase(
    tableRepository,
    tableUpdateParams
  );
  const tableRegenerateCodeUsecase = new TableRegenerateCodeUsecase(
    tableRepository
  );

  return (
    <TableUpdateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      tableUpdateUsecase={tableUpdateUsecase}
      tableRegenerateCodeUsecase={tableRegenerateCodeUsecase}
    />
  );
}
