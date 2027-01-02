import { QueryClient } from '@tanstack/react-query';
import {
  ApiAuthRepository,
  ApiGameCategoryRepository,
  ApiGameRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  GameCreateParams,
  GameCreateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { GameCreateHandler } from '../../presentation';

export type GameCreateProps = {
  gameCreateParams: GameCreateParams;
};

export function GameCreate({ gameCreateParams }: GameCreateProps) {
  const client = new QueryClient();
  const gameRepository = new ApiGameRepository(client);
  const gameCategoryRepository = new ApiGameCategoryRepository(client);
  const authRepository = new ApiAuthRepository();
  const profileRepository = new ApiProfileRepository(client);

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(profileRepository);
  const gameCreateUsecase = new GameCreateUsecase(
    gameRepository,
    gameCategoryRepository,
    gameCreateParams
  );

  return (
    <GameCreateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      gameCreateUsecase={gameCreateUsecase}
    />
  );
}
