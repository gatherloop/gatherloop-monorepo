import {
  ApiAuthRepository,
  ApiGameRepository,
  UrlGameListQueryRepository,
  ApiProfileRepository,
} from '../../data';
import {
  GameListUsecase,
  GameDeleteUsecase,
  AuthLogoutUsecase,
  GameListParams,
  ProfileFindUsecase,
} from '../../domain';
import { GameListHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export type GameListProps = {
  gameListParams: GameListParams;
};

export function GameList({ gameListParams }: GameListProps) {
  const client = new QueryClient();
  const gameRepository = new ApiGameRepository(client);
  const gameListQueryRepository = new UrlGameListQueryRepository();
  const authRepository = new ApiAuthRepository();
  const profileRepository = new ApiProfileRepository(client);

  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(profileRepository);
  const gameDeleteUsecase = new GameDeleteUsecase(gameRepository);
  const gameListUsecase = new GameListUsecase(
    gameRepository,
    gameListQueryRepository,
    gameListParams
  );

  return (
    <GameListHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      gameListUsecase={gameListUsecase}
      gameDeleteUsecase={gameDeleteUsecase}
    />
  );
}
