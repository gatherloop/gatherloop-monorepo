import {
  ApiAuthRepository,
  ApiVariantRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  RecipeDetailParams,
  RecipeDetailUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { RecipeDetailHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type RecipeDetailProps = {
  recipeDetailParams: RecipeDetailParams;
};

export function RecipeDetail({ recipeDetailParams }: RecipeDetailProps) {
  const client = new QueryClient();
  const recipeDetailUsecase = new RecipeDetailUsecase(
    new ApiVariantRepository(client),
    recipeDetailParams
  );
  const authLogoutUsecase = new AuthLogoutUsecase(new ApiAuthRepository());
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );

  return (
    <RecipeDetailHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      recipeDetailUsecase={recipeDetailUsecase}
    />
  );
}
