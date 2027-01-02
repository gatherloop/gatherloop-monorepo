import {
  GameCategoryListUsecase,
  GameCategoryListAction,
  GameCategoryListState,
  GameCategoryListParams,
} from './gameCategoryList';
import { MockGameCategoryRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

describe('GameCategoryListUsecase', () => {
  describe('success flow', () => {
    it('should transition loading → loaded → revalidating → loaded', async () => {
      const repository = new MockGameCategoryRepository();
      const usecase = new GameCategoryListUsecase(repository, {
        gameCategories: [],
      });
      const gameCategoryList = new UsecaseTester<
        GameCategoryListUsecase,
        GameCategoryListState,
        GameCategoryListAction,
        GameCategoryListParams
      >(usecase);

      expect(gameCategoryList.state).toEqual({
        type: 'loading',
        gameCategories: [],
        errorMessage: null,
      });

      await flushPromises();
      expect(gameCategoryList.state).toEqual({
        type: 'loaded',
        gameCategories: repository.gameCategories,
        errorMessage: null,
      });

      gameCategoryList.dispatch({ type: 'FETCH' });
      expect(gameCategoryList.state).toEqual({
        type: 'revalidating',
        gameCategories: repository.gameCategories,
        errorMessage: null,
      });

      await flushPromises();
      expect(gameCategoryList.state).toEqual({
        type: 'loaded',
        gameCategories: repository.gameCategories,
        errorMessage: null,
      });
    });
  });

  describe('failed flow', () => {
    it('should transition loading → error → loading → loaded', async () => {
      const repository = new MockGameCategoryRepository();
      repository.setShouldFail(true);
      const usecase = new GameCategoryListUsecase(repository, {
        gameCategories: [],
      });
      const gameCategoryList = new UsecaseTester<
        GameCategoryListUsecase,
        GameCategoryListState,
        GameCategoryListAction,
        GameCategoryListParams
      >(usecase);

      expect(gameCategoryList.state).toEqual({
        type: 'loading',
        gameCategories: [],
        errorMessage: null,
      });

      await flushPromises();
      expect(gameCategoryList.state).toEqual({
        type: 'error',
        gameCategories: [],
        errorMessage: 'Failed to fetch game categories',
      });

      repository.setShouldFail(false);
      gameCategoryList.dispatch({ type: 'FETCH' });
      expect(gameCategoryList.state).toEqual({
        type: 'loading',
        gameCategories: [],
        errorMessage: null,
      });

      await flushPromises();
      expect(gameCategoryList.state).toEqual({
        type: 'loaded',
        gameCategories: repository.gameCategories,
        errorMessage: null,
      });
    });
  });

  it('show loaded state when initial data is given', async () => {
    const repository = new MockGameCategoryRepository();

    const gameCategories = [
      {
        id: 1,
        name: 'GameCategory Test 1', gameCount: 0,
        createdAt: new Date().toISOString(),
      },
    ];

    const usecase = new GameCategoryListUsecase(repository, { gameCategories });

    const gameCategoryList = new UsecaseTester<
      GameCategoryListUsecase,
      GameCategoryListState,
      GameCategoryListAction,
      GameCategoryListParams
    >(usecase);

    expect(gameCategoryList.state).toEqual({
      type: 'loaded',
      gameCategories,
      errorMessage: null,
    });
  });
});
