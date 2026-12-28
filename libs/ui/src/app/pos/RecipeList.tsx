import {
  ApiAuthRepository,
  ApiVariantRepository,
  UrlVariantListQueryRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  VariantListParams,
  VariantListUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { RecipeListHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type RecipeListProps = {
  variantListParams: VariantListParams;
};

export function RecipeList({ variantListParams }: RecipeListProps) {
  const client = new QueryClient();
  const variantListUsecase = new VariantListUsecase(
    new ApiVariantRepository(client),
    new UrlVariantListQueryRepository(),
    {
      ...variantListParams,
      saleType: 'purchase',
      sortBy: 'name',
      orderBy: 'asc',
    }
  );
  const authLogoutUsecase = new AuthLogoutUsecase(new ApiAuthRepository());
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );

  return (
    <RecipeListHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      variantListUsecase={variantListUsecase}
    />
  );
}
