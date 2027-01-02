import { QueryClient } from '@tanstack/react-query';
// eslint-disable-next-line @nx/enforce-module-boundaries
import {
  gameCategoryCreate,
  gameCategoryDeleteById,
  gameCategoryFindById,
  gameCategoryFindByIdQueryKey,
  gameCategoryList,
  gameCategoryListQueryKey,
  gameCategoryUpdateById,
} from '../../../../api-contract/src';
import { GameCategory, GameCategoryRepository } from '../../domain';
import { throwRejection } from './requestRejectedError';
import { RequestConfig } from '@kubb/swagger-client/client';
import { toApiGameCategory, toGameCategory } from './gameCategory.transformer';

export class ApiGameCategoryRepository implements GameCategoryRepository {
  client: QueryClient;

  constructor(client: QueryClient) {
    this.client = client;
  }

  fetchGameCategoryById = (
    gameCategoryId: number,
    options?: Partial<RequestConfig>
  ) => {
    return this.client
      .fetchQuery({
        queryKey: gameCategoryFindByIdQueryKey(gameCategoryId),
        queryFn: () => gameCategoryFindById(gameCategoryId, options),
      })
      .then(({ data }) => toGameCategory(data));
  };

  createGameCategory: GameCategoryRepository['createGameCategory'] = (
    formValues
  ) => {
    return gameCategoryCreate(toApiGameCategory(formValues)).then(
      () => undefined,
      throwRejection
    );
  };

  updateGameCategory: GameCategoryRepository['updateGameCategory'] = (
    formValues,
    gameCategoryId
  ) => {
    return gameCategoryUpdateById(
      gameCategoryId,
      toApiGameCategory(formValues)
    ).then(() => undefined, throwRejection);
  };

  deleteGameCategoryById: GameCategoryRepository['deleteGameCategoryById'] = (
    gameCategoryId
  ) => {
    return gameCategoryDeleteById(gameCategoryId).then(
      () => undefined,
      throwRejection
    );
  };

  fetchGameCategoryList = (
    options?: Partial<RequestConfig>
  ): Promise<GameCategory[]> => {
    return this.client
      .fetchQuery({
        queryKey: gameCategoryListQueryKey(),
        queryFn: () => gameCategoryList(options),
      })
      .then((data) => data.data.map(toGameCategory));
  };
}
