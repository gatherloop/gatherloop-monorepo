import { ApiAuthRepository, ApiSupplierRepository, ApiProfileRepository } from '../../data';
import {
  AuthLogoutUsecase,
  SupplierUpdateParams,
  SupplierUpdateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { SupplierUpdateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type SupplierUpdateProps = {
  supplierUpdateParams: SupplierUpdateParams;
};

export function SupplierUpdate({
  supplierUpdateParams,
}: SupplierUpdateProps) {
  const client = new QueryClient();
  const authRepository = new ApiAuthRepository();
  const supplierRepository = new ApiSupplierRepository(client);

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const supplierUpdateUsecase = new SupplierUpdateUsecase(
    supplierRepository,
    supplierUpdateParams
  );

  return (
    <SupplierUpdateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      supplierUpdateUsecase={supplierUpdateUsecase}
    />
  );
}
