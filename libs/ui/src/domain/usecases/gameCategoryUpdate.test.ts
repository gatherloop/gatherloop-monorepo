import {
  GameCategoryUpdateUsecase,
  GameCategoryUpdateState,
  GameCategoryUpdateAction,
  GameCategoryUpdateParams,
} from './gameCategoryUpdate';
import { MockGameCategoryRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

describe('GameCategoryUpdateUsecase', () => {
  describe('success flow - fetch then submit', () => {
    it('should transition loading → loaded → submitting → submitSuccess', async () => {
      const repository = new MockGameCategoryRepository();
      const usecase = new GameCategoryUpdateUsecase(repository, {
        gameCategoryId: 1,
        gameCategory: null,
      });
      const tester = new UsecaseTester<
        GameCategoryUpdateUsecase,
        GameCategoryUpdateState,
        GameCategoryUpdateAction,
        GameCategoryUpdateParams
      >(usecase);

      expect(tester.state.type).toBe('loading');

      await flushPromises();
      expect(tester.state.type).toBe('loaded');

      tester.dispatch({
        type: 'SUBMIT',
        values: { name: 'Updated Game Category' },
      });
      expect(tester.state.type).toBe('submitting');

      await flushPromises();
      expect(tester.state.type).toBe('submitSuccess');
    });
  });

  describe('error flow - fetch error', () => {
    it('should transition loading → error → loading → loaded', async () => {
      const repository = new MockGameCategoryRepository();
      repository.setShouldFail(true);
      const usecase = new GameCategoryUpdateUsecase(repository, {
        gameCategoryId: 1,
        gameCategory: null,
      });
      const tester = new UsecaseTester<
        GameCategoryUpdateUsecase,
        GameCategoryUpdateState,
        GameCategoryUpdateAction,
        GameCategoryUpdateParams
      >(usecase);

      expect(tester.state.type).toBe('loading');

      await flushPromises();
      expect(tester.state.type).toBe('error');

      repository.setShouldFail(false);
      tester.dispatch({ type: 'FETCH' });
      expect(tester.state.type).toBe('loading');

      await flushPromises();
      expect(tester.state.type).toBe('loaded');
    });
  });

  describe('error flow - submit error', () => {
    it('should transition loaded → submitting → submitError', async () => {
      const repository = new MockGameCategoryRepository();
      repository.setShouldFail(true);
      const usecase = new GameCategoryUpdateUsecase(repository, {
        gameCategoryId: 1,
        gameCategory: repository.gameCategories[0],
      });
      const tester = new UsecaseTester<
        GameCategoryUpdateUsecase,
        GameCategoryUpdateState,
        GameCategoryUpdateAction,
        GameCategoryUpdateParams
      >(usecase);

      expect(tester.state.type).toBe('loaded');

      tester.dispatch({
        type: 'SUBMIT',
        values: { name: 'Updated Game Category' },
      });
      expect(tester.state.type).toBe('submitting');

      await flushPromises();
      expect(tester.state.type).toBe('submitError');
    });
  });

  it('starts in loaded state when data is preloaded', () => {
    const repository = new MockGameCategoryRepository();
    const existing = repository.gameCategories[0];
    const usecase = new GameCategoryUpdateUsecase(repository, {
      gameCategoryId: 1,
      gameCategory: existing,
    });
    const tester = new UsecaseTester<
      GameCategoryUpdateUsecase,
      GameCategoryUpdateState,
      GameCategoryUpdateAction,
      GameCategoryUpdateParams
    >(usecase);
    expect(tester.state.type).toBe('loaded');
  });
});
