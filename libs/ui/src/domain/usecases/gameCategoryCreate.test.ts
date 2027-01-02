import {
  GameCategoryCreateUsecase,
  GameCategoryCreateState,
  GameCategoryCreateAction,
} from './gameCategoryCreate';
import { MockGameCategoryRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

describe('GameCategoryCreateUsecase', () => {
  describe('success flow', () => {
    it('should transition loaded → submitting → submitSuccess', async () => {
      const repository = new MockGameCategoryRepository();
      const usecase = new GameCategoryCreateUsecase(repository);
      const tester = new UsecaseTester<
        GameCategoryCreateUsecase,
        GameCategoryCreateState,
        GameCategoryCreateAction,
        undefined
      >(usecase);

      expect(tester.state.type).toBe('loaded');

      tester.dispatch({
        type: 'SUBMIT',
        values: { name: 'New Game Category' },
      });
      expect(tester.state.type).toBe('submitting');

      await flushPromises();
      expect(tester.state.type).toBe('submitSuccess');
    });
  });

  describe('error flow', () => {
    it('should transition loaded → submitting → submitError', async () => {
      const repository = new MockGameCategoryRepository();
      repository.setShouldFail(true);
      const usecase = new GameCategoryCreateUsecase(repository);
      const tester = new UsecaseTester<
        GameCategoryCreateUsecase,
        GameCategoryCreateState,
        GameCategoryCreateAction,
        undefined
      >(usecase);

      expect(tester.state.type).toBe('loaded');

      tester.dispatch({
        type: 'SUBMIT',
        values: { name: 'New Game Category' },
      });
      expect(tester.state.type).toBe('submitting');

      await flushPromises();
      expect(tester.state.type).toBe('submitError');
    });
  });

  it('keeps the reason when the API rejects the name', async () => {
    const repository = new MockGameCategoryRepository();
    repository.setRejection('Game category name already exists');
    const tester = new UsecaseTester<
      GameCategoryCreateUsecase,
      GameCategoryCreateState,
      GameCategoryCreateAction,
      undefined
    >(new GameCategoryCreateUsecase(repository));

    tester.dispatch({ type: 'SUBMIT', values: { name: 'Adu Strategi' } });
    await flushPromises();

    expect(tester.state).toEqual({
      type: 'submitError',
      errorMessage: 'Game category name already exists',
      values: { name: 'Adu Strategi' },
    });
  });
});
