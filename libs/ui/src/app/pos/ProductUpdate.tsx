import {
  ApiAuthRepository,
  ApiCategoryRepository,
  ApiProductRepository,
  ApiVariantRepository,
  ApiMaterialRepository,
  UrlMaterialListQueryRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  MaterialListUsecase,
  ProductUpdateParams,
  ProductUpdateUsecase,
  VariantDeleteUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { ProductUpdateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type ProductUpdateProps = {
  productUpdateParams: ProductUpdateParams;
};

export function ProductUpdate({
  productUpdateParams,
}: ProductUpdateProps) {
  const client = new QueryClient();
  const productRepository = new ApiProductRepository(client);
  const categoryRepository = new ApiCategoryRepository(client);
  const variantRepository = new ApiVariantRepository(client);
  const authRepository = new ApiAuthRepository();

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );
  const materialListUsecase = new MaterialListUsecase(
    new ApiMaterialRepository(client),
    new UrlMaterialListQueryRepository(),
    { materials: [], totalItem: 0 }
  );
  const productUpdateUsecase = new ProductUpdateUsecase(
    productRepository,
    categoryRepository,
    variantRepository,
    productUpdateParams
  );
  const variantDeleteUsecase = new VariantDeleteUsecase(variantRepository);

  return (
    <ProductUpdateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      productUpdateUsecase={productUpdateUsecase}
      variantDeleteUsecase={variantDeleteUsecase}
      materialListUsecase={materialListUsecase}
    />
  );
}
