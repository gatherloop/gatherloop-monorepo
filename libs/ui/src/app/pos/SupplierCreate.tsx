import {
  ApiAuthRepository,
  ApiSupplierRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  SupplierCreateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { SupplierCreateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export function SupplierCreate() {
  const client = new QueryClient();
  const supplierRepository = new ApiSupplierRepository(client);
  const authRepository = new ApiAuthRepository();

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const supplierCreateUsecase = new SupplierCreateUsecase(supplierRepository);

  return (
    <SupplierCreateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      supplierCreateUsecase={supplierCreateUsecase}
    />
  );
}
