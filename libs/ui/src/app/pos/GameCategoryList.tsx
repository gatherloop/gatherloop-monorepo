import {
  ApiAuthRepository,
  ApiGameCategoryRepository,
  ApiProfileRepository,
} from '../../data';
import {
  GameCategoryListUsecase,
  GameCategoryDeleteUsecase,
  AuthLogoutUsecase,
  GameCategoryListParams,
  ProfileFindUsecase,
} from '../../domain';
import { GameCategoryListHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type GameCategoryListProps = {
  gameCategoryListParams: GameCategoryListParams;
};

export function GameCategoryList({
  gameCategoryListParams,
}: GameCategoryListProps) {
  const client = new QueryClient();
  const gameCategoryRepository = new ApiGameCategoryRepository(client);
  const authRepository = new ApiAuthRepository();
  const profileRepository = new ApiProfileRepository(client);

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(profileRepository);
  const gameCategoryDeleteUsecase = new GameCategoryDeleteUsecase(
    gameCategoryRepository
  );
  const gameCategoryListUsecase = new GameCategoryListUsecase(
    gameCategoryRepository,
    gameCategoryListParams
  );

  return (
    <GameCategoryListHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      gameCategoryListUsecase={gameCategoryListUsecase}
      gameCategoryDeleteUsecase={gameCategoryDeleteUsecase}
    />
  );
}
