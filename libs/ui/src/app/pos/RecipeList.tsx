import {
  ApiAuthRepository,
  ApiVariantRepository,
  UrlVariantListQueryRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  VariantListParams,
  VariantListUsecase,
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

  return (
    <RecipeListHandler
      authLogoutUsecase={authLogoutUsecase}
      variantListUsecase={variantListUsecase}
    />
  );
}
