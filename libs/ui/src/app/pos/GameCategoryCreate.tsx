import {
  ApiAuthRepository,
  ApiGameCategoryRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  GameCategoryCreateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { GameCategoryCreateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export function GameCategoryCreate() {
  const client = new QueryClient();
  const gameCategoryRepository = new ApiGameCategoryRepository(client);
  const authRepository = new ApiAuthRepository();
  const profileRepository = new ApiProfileRepository(client);

  const gameCategoryCreateUsecase = new GameCategoryCreateUsecase(
    gameCategoryRepository
  );
  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(profileRepository);

  return (
    <GameCategoryCreateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      gameCategoryCreateUsecase={gameCategoryCreateUsecase}
    />
  );
}
