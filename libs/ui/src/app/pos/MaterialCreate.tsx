import {
  ApiAuthRepository,
  ApiMaterialRepository,
  ApiSupplierRepository,
  UrlSupplierListQueryRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  MaterialCreateUsecase,
  SupplierListParams,
  SupplierListUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { MaterialCreateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type MaterialCreateProps = {
  supplierListParams?: SupplierListParams;
};

export function MaterialCreate({ supplierListParams }: MaterialCreateProps) {
  const client = new QueryClient();
  const materialRepository = new ApiMaterialRepository(client);
  const supplierRepository = new ApiSupplierRepository(client);
  const authRepository = new ApiAuthRepository();
  const supplierListQueryRepository = new UrlSupplierListQueryRepository();

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const materialCreateUsecase = new MaterialCreateUsecase(materialRepository);
  const supplierListUsecase = new SupplierListUsecase(
    supplierRepository,
    supplierListQueryRepository,
    supplierListParams ?? { suppliers: [], totalItem: 0 }
  );

  return (
    <MaterialCreateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      materialCreateUsecase={materialCreateUsecase}
      supplierListUsecase={supplierListUsecase}
    />
  );
}
