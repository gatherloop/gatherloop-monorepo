import { QueryClient } from '@tanstack/react-query';
// eslint-disable-next-line @nx/enforce-module-boundaries
import {
  gameCreate,
  gameDeleteById,
  gameFindById,
  gameFindByIdQueryKey,
  gameList,
  GameList200,
  gameListQueryKey,
  gameUpdateById,
} from '../../../../api-contract/src';
import { GameRepository } from '../../domain';
import { throwRejection } from './requestRejectedError';
import { RequestConfig } from '@kubb/swagger-client/client';
import { toApiGame, toGame } from './game.transformer';

export class ApiGameRepository implements GameRepository {
  client: QueryClient;

  constructor(client: QueryClient) {
    this.client = client;
  }

  fetchGameById = (gameId: number, options?: Partial<RequestConfig>) => {
    return this.client
      .fetchQuery({
        queryKey: gameFindByIdQueryKey(gameId),
        queryFn: () => gameFindById(gameId, options),
      })
      .then(({ data }) => toGame(data));
  };

  createGame: GameRepository['createGame'] = (formValues) => {
    return gameCreate(toApiGame(formValues)).then(
      () => undefined,
      throwRejection
    );
  };

  updateGame: GameRepository['updateGame'] = (formValues, gameId) => {
    return gameUpdateById(gameId, toApiGame(formValues)).then(
      () => undefined,
      throwRejection
    );
  };

  deleteGameById: GameRepository['deleteGameById'] = (gameId) => {
    return gameDeleteById(gameId).then(() => undefined, throwRejection);
  };

  getGameList: GameRepository['getGameList'] = ({
    itemPerPage,
    orderBy,
    page,
    query,
    sortBy,
  }) => {
    const params = {
      query,
      skip: (page - 1) * itemPerPage,
      limit: itemPerPage,
      order: orderBy,
      sortBy,
    };

    const res = this.client.getQueryState<GameList200>(
      gameListQueryKey(params)
    )?.data;

    this.client.removeQueries({ queryKey: gameListQueryKey(params) });

    return {
      games: res?.data.map(toGame) ?? [],
      totalItem: res?.meta.total ?? 0,
    };
  };

  fetchGameList = (
    {
      itemPerPage,
      orderBy,
      page,
      query,
      sortBy,
    }: {
      page: number;
      itemPerPage: number;
      query: string;
      sortBy: 'created_at';
      orderBy: 'asc' | 'desc';
    },
    options?: Partial<RequestConfig>
  ) => {
    const params = {
      query,
      skip: (page - 1) * itemPerPage,
      limit: itemPerPage,
      order: orderBy,
      sortBy,
    };

    return this.client
      .fetchQuery({
        queryKey: gameListQueryKey(params),
        queryFn: () => gameList(params, options),
      })
      .then((data) => ({
        games: data.data.map(toGame),
        totalItem: data.meta.total,
      }));
  };
}
