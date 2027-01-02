import {
  ApiAuthRepository,
  ApiGameCategoryRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  GameCategoryUpdateParams,
  GameCategoryUpdateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { GameCategoryUpdateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type GameCategoryUpdateProps = {
  gameCategoryUpdateParams: GameCategoryUpdateParams;
};

export function GameCategoryUpdate({
  gameCategoryUpdateParams,
}: GameCategoryUpdateProps) {
  const client = new QueryClient();
  const gameCategoryRepository = new ApiGameCategoryRepository(client);
  const authRepository = new ApiAuthRepository();
  const profileRepository = new ApiProfileRepository(client);

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(profileRepository);
  const gameCategoryUpdateUsecase = new GameCategoryUpdateUsecase(
    gameCategoryRepository,
    gameCategoryUpdateParams
  );

  return (
    <GameCategoryUpdateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      gameCategoryUpdateUsecase={gameCategoryUpdateUsecase}
    />
  );
}
