import {
  ApiAuthRepository,
  ApiCategoryRepository,
  ApiProductRepository,
  ApiMaterialRepository,
  UrlMaterialListQueryRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  MaterialListUsecase,
  ProductCreateParams,
  ProductCreateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { ProductCreateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type ProductCreateProps = {
  productCreateParams: ProductCreateParams;
};

export function ProductCreate({ productCreateParams }: ProductCreateProps) {
  const client = new QueryClient();
  const productRepository = new ApiProductRepository(client);
  const categoryRepository = new ApiCategoryRepository(client);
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
  const productCreateUsecase = new ProductCreateUsecase(
    productRepository,
    categoryRepository,
    productCreateParams
  );

  return (
    <ProductCreateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      productCreateUsecase={productCreateUsecase}
      materialListUsecase={materialListUsecase}
    />
  );
}
