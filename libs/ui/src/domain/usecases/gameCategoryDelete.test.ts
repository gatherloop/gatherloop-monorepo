import {
  GameCategoryDeleteUsecase,
  GameCategoryDeleteState,
  GameCategoryDeleteAction,
} from './gameCategoryDelete';
import { MockGameCategoryRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

const createTester = (repository: MockGameCategoryRepository) =>
  new UsecaseTester<
    GameCategoryDeleteUsecase,
    GameCategoryDeleteState,
    GameCategoryDeleteAction,
    undefined
  >(new GameCategoryDeleteUsecase(repository));

describe('GameCategoryDeleteUsecase', () => {
  it('deletes the game category after confirmation', async () => {
    const repository = new MockGameCategoryRepository();
    const tester = createTester(repository);

    tester.dispatch({ type: 'SHOW_CONFIRMATION', gameCategoryId: 2 });
    expect(tester.state.type).toBe('shown');

    tester.dispatch({ type: 'DELETE' });
    expect(tester.state.type).toBe('deleting');

    await flushPromises();
    expect(tester.state.type).toBe('hidden');
    expect(repository.gameCategories.map(({ id }) => id)).toEqual([1]);
  });

  it('deletes nothing when cancelled', () => {
    const repository = new MockGameCategoryRepository();
    const tester = createTester(repository);

    tester.dispatch({ type: 'SHOW_CONFIRMATION', gameCategoryId: 2 });
    tester.dispatch({ type: 'HIDE_CONFIRMATION' });

    expect(tester.state.type).toBe('hidden');
    expect(repository.gameCategories).toHaveLength(2);
  });

  it.each([
    ['Game category is still in use', 'Game category is still in use'],
    [null, 'Delete Game Category Error'],
  ])(
    'returns to the confirmation when rejected with %p',
    async (rejection, message) => {
      const repository = new MockGameCategoryRepository();
      if (rejection) repository.setRejection(rejection);
      else repository.setShouldFail(true);
      const tester = createTester(repository);

      tester.dispatch({ type: 'SHOW_CONFIRMATION', gameCategoryId: 2 });
      tester.dispatch({ type: 'DELETE' });
      await flushPromises();

      expect(tester.state).toEqual({
        type: 'shown',
        gameCategoryId: 2,
        errorMessage: message,
      });
    }
  );
});
