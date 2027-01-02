import { QueryClient } from '@tanstack/react-query';
import {
  ApiAuthRepository,
  ApiGameCategoryRepository,
  ApiGameRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  GameUpdateParams,
  GameUpdateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { GameUpdateHandler } from '../../presentation';

export type GameUpdateProps = {
  gameUpdateParams: GameUpdateParams;
};

export function GameUpdate({ gameUpdateParams }: GameUpdateProps) {
  const client = new QueryClient();
  const gameRepository = new ApiGameRepository(client);
  const gameCategoryRepository = new ApiGameCategoryRepository(client);
  const authRepository = new ApiAuthRepository();
  const profileRepository = new ApiProfileRepository(client);

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(profileRepository);
  const gameUpdateUsecase = new GameUpdateUsecase(
    gameRepository,
    gameCategoryRepository,
    gameUpdateParams
  );

  return (
    <GameUpdateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      gameUpdateUsecase={gameUpdateUsecase}
    />
  );
}
