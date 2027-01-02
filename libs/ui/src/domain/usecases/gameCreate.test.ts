import {
  GameCreateAction,
  GameCreateParams,
  GameCreateState,
  GameCreateUsecase,
} from './gameCreate';
import { GameForm } from '../entities';
import {
  MockGameCategoryRepository,
  MockGameRepository,
} from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

const createTester = (
  gameRepository: MockGameRepository,
  gameCategoryRepository = new MockGameCategoryRepository()
) =>
  new UsecaseTester<
    GameCreateUsecase,
    GameCreateState,
    GameCreateAction,
    GameCreateParams
  >(
    new GameCreateUsecase(gameRepository, gameCategoryRepository, {
      gameCategories: [],
    })
  );

const values: GameForm = {
  title: 'Skull',
  description: '',
  imageUrl: '',
  categoryId: 1,
  minPlayers: 3,
  maxPlayers: 6,
  minPlayingMinutes: 15,
  maxPlayingMinutes: 45,
  minAge: 10,
  complexity: 1.1,
};

describe('GameCreateUsecase', () => {
  it('fetches the categories and creates the game', async () => {
    const gameRepository = new MockGameRepository();
    const tester = createTester(gameRepository);
    expect(tester.state.type).toBe('loading');

    await flushPromises();
    expect(tester.state.type).toBe('loaded');
    expect(tester.state.gameCategories).toHaveLength(2);

    tester.dispatch({ type: 'SUBMIT', values });
    await flushPromises();

    expect(tester.state.type).toBe('submitSuccess');
    expect(gameRepository.games[2]).toEqual(
      expect.objectContaining({ title: 'Skull', imageUrl: null })
    );
  });

  it('loads the form when there are no categories yet', async () => {
    const gameCategoryRepository = new MockGameCategoryRepository();
    gameCategoryRepository.gameCategories = [];
    const tester = createTester(
      new MockGameRepository(),
      gameCategoryRepository
    );

    await flushPromises();

    expect(tester.state.type).toBe('loaded');
  });

  it('recovers from a failed category fetch', async () => {
    const gameCategoryRepository = new MockGameCategoryRepository();
    gameCategoryRepository.setShouldFail(true);
    const tester = createTester(
      new MockGameRepository(),
      gameCategoryRepository
    );
    await flushPromises();
    expect(tester.state.type).toBe('error');

    gameCategoryRepository.setShouldFail(false);
    tester.dispatch({ type: 'FETCH' });
    await flushPromises();

    expect(tester.state.type).toBe('loaded');
  });

  it('shows why the API rejected the game and allows another try', async () => {
    const gameRepository = new MockGameRepository();
    gameRepository.setRejection('Game category does not exist');
    const tester = createTester(gameRepository);
    await flushPromises();

    tester.dispatch({ type: 'SUBMIT', values });
    await flushPromises();
    expect(tester.state.errorMessage).toBe('Game category does not exist');

    gameRepository.setRejection(null);
    tester.dispatch({ type: 'SUBMIT', values });
    await flushPromises();
    expect(tester.state.type).toBe('submitSuccess');
  });
});
