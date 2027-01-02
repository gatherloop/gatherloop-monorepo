import {
  GameDeleteUsecase,
  GameDeleteState,
  GameDeleteAction,
} from './gameDelete';
import { MockGameRepository } from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

const createTester = (repository: MockGameRepository) =>
  new UsecaseTester<
    GameDeleteUsecase,
    GameDeleteState,
    GameDeleteAction,
    undefined
  >(new GameDeleteUsecase(repository));

describe('GameDeleteUsecase', () => {
  it('deletes the game after confirmation', async () => {
    const repository = new MockGameRepository();
    const tester = createTester(repository);

    tester.dispatch({ type: 'SHOW_CONFIRMATION', gameId: 2 });
    expect(tester.state.type).toBe('shown');

    tester.dispatch({ type: 'DELETE' });
    expect(tester.state.type).toBe('deleting');

    await flushPromises();
    expect(tester.state.type).toBe('hidden');
    expect(repository.games.map(({ id }) => id)).toEqual([1]);
  });

  it('deletes nothing when cancelled', () => {
    const repository = new MockGameRepository();
    const tester = createTester(repository);

    tester.dispatch({ type: 'SHOW_CONFIRMATION', gameId: 2 });
    tester.dispatch({ type: 'HIDE_CONFIRMATION' });

    expect(tester.state.type).toBe('hidden');
    expect(repository.games).toHaveLength(2);
  });

  it.each([
    ['Game cannot be deleted', 'Game cannot be deleted'],
    [null, 'Delete Game Error'],
  ])(
    'returns to the confirmation when rejected with %p',
    async (rejection, message) => {
      const repository = new MockGameRepository();
      if (rejection) repository.setRejection(rejection);
      else repository.setShouldFail(true);
      const tester = createTester(repository);

      tester.dispatch({ type: 'SHOW_CONFIRMATION', gameId: 2 });
      tester.dispatch({ type: 'DELETE' });
      await flushPromises();

      expect(tester.state).toEqual({
        type: 'shown',
        gameId: 2,
        errorMessage: message,
      });
    }
  );
});
