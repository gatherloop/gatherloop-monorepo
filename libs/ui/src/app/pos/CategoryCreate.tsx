import {
  ApiAuthRepository,
  ApiCategoryRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  CategoryCreateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { CategoryCreateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export function CategoryCreate() {
  const client = new QueryClient();
  const categoryRepository = new ApiCategoryRepository(client);
  const authRepository = new ApiAuthRepository();

  const categoryCreateUsecase = new CategoryCreateUsecase(categoryRepository);
  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );

  return (
    <CategoryCreateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      categoryCreateUsecase={categoryCreateUsecase}
    />
  );
}
