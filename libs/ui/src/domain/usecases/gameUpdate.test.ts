import {
  GameUpdateAction,
  GameUpdateParams,
  GameUpdateState,
  GameUpdateUsecase,
} from './gameUpdate';
import {
  MockGameCategoryRepository,
  MockGameRepository,
} from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

const createTester = (
  gameRepository: MockGameRepository,
  params: GameUpdateParams = { gameId: 1, game: null, gameCategories: [] }
) =>
  new UsecaseTester<
    GameUpdateUsecase,
    GameUpdateState,
    GameUpdateAction,
    GameUpdateParams
  >(
    new GameUpdateUsecase(
      gameRepository,
      new MockGameCategoryRepository(),
      params
    )
  );

describe('GameUpdateUsecase', () => {
  it('fetches the game with the categories and saves the changes', async () => {
    const gameRepository = new MockGameRepository();
    const tester = createTester(gameRepository);
    expect(tester.state.type).toBe('loading');

    await flushPromises();
    expect(tester.state.type).toBe('loaded');
    expect(tester.state.values).toEqual({
      title: 'Mock Game 1',
      description: 'Bluff your way to power',
      imageUrl: 'https://example.com/game-1.png',
      categoryId: 1,
      minPlayers: 2,
      maxPlayers: 6,
      minPlayingMinutes: 10,
      maxPlayingMinutes: 15,
      minAge: 10,
      complexity: 1.4,
    });

    tester.dispatch({
      type: 'SUBMIT',
      values: { ...tester.state.values, categoryId: 2, imageUrl: '' },
    });
    await flushPromises();

    expect(tester.state.type).toBe('submitSuccess');
    expect(gameRepository.games[0].category.id).toBe(2);
    expect(gameRepository.games[0].imageUrl).toBeNull();
  });

  it('starts loaded with the values given by the page', () => {
    const gameRepository = new MockGameRepository();
    const tester = createTester(gameRepository, {
      gameId: 2,
      game: gameRepository.games[1],
      gameCategories: new MockGameCategoryRepository().gameCategories,
    });

    expect(tester.state.type).toBe('loaded');
    expect(tester.state.values.imageUrl).toBe('');
  });

  it('recovers from a failed fetch', async () => {
    const gameRepository = new MockGameRepository();
    gameRepository.setShouldFail(true);
    const tester = createTester(gameRepository);
    await flushPromises();
    expect(tester.state.type).toBe('error');

    gameRepository.setShouldFail(false);
    tester.dispatch({ type: 'FETCH' });
    await flushPromises();

    expect(tester.state.type).toBe('loaded');
  });

  it('shows why the API rejected the change', async () => {
    const gameRepository = new MockGameRepository();
    const tester = createTester(gameRepository);
    await flushPromises();
    gameRepository.setRejection('Game category does not exist');

    tester.dispatch({ type: 'SUBMIT', values: tester.state.values });
    await flushPromises();

    expect(tester.state.type).toBe('submitError');
    expect(tester.state.errorMessage).toBe('Game category does not exist');
  });
});
