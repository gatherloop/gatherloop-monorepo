import {
  GameListUsecase,
  GameListAction,
  GameListState,
  GameListParams,
} from './gameList';
import {
  MockGameRepository,
  MockGameListQueryRepository,
} from '../../data/mock';
import { UsecaseTester, flushPromises } from '../../utils/usecase';

describe('GameListUsecase', () => {
  describe('success flow', () => {
    it('should transition loading → loaded → revalidating → loaded → changingParams', async () => {
      const repository = new MockGameRepository();
      const gameListQueryRepository = new MockGameListQueryRepository();
      const usecase = new GameListUsecase(repository, gameListQueryRepository, {
        games: [],
        totalItem: 0,
      });

      const gameList = new UsecaseTester<
        GameListUsecase,
        GameListState,
        GameListAction,
        GameListParams
      >(usecase);

      expect(gameList.state).toEqual({
        type: 'loading',
        games: [],
        totalItem: 0,
        page: gameListQueryRepository.getPage(),
        query: gameListQueryRepository.getSearchQuery(),
        errorMessage: null,
        sortBy: gameListQueryRepository.getSortBy(),
        orderBy: gameListQueryRepository.getOrderBy(),
        itemPerPage: gameListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });

      await flushPromises();
      expect(gameList.state).toEqual({
        type: 'loaded',
        games: repository.games,
        totalItem: repository.games.length,
        page: gameListQueryRepository.getPage(),
        query: gameListQueryRepository.getSearchQuery(),
        errorMessage: null,
        sortBy: gameListQueryRepository.getSortBy(),
        orderBy: gameListQueryRepository.getOrderBy(),
        itemPerPage: gameListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });

      gameList.dispatch({ type: 'FETCH' });
      expect(gameList.state).toEqual({
        type: 'revalidating',
        games: repository.games,
        totalItem: repository.games.length,
        page: gameListQueryRepository.getPage(),
        query: gameListQueryRepository.getSearchQuery(),
        errorMessage: null,
        sortBy: gameListQueryRepository.getSortBy(),
        orderBy: gameListQueryRepository.getOrderBy(),
        itemPerPage: gameListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });

      await flushPromises();
      expect(gameList.state).toEqual({
        type: 'loaded',
        games: repository.games,
        totalItem: repository.games.length,
        page: gameListQueryRepository.getPage(),
        query: gameListQueryRepository.getSearchQuery(),
        errorMessage: null,
        sortBy: gameListQueryRepository.getSortBy(),
        orderBy: gameListQueryRepository.getOrderBy(),
        itemPerPage: gameListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });

      gameList.dispatch({ type: 'CHANGE_PARAMS', page: 2 });
      expect(gameList.state).toEqual({
        type: 'changingParams',
        games: repository.games,
        totalItem: repository.games.length,
        page: 2,
        query: gameListQueryRepository.getSearchQuery(),
        errorMessage: null,
        sortBy: gameListQueryRepository.getSortBy(),
        orderBy: gameListQueryRepository.getOrderBy(),
        itemPerPage: gameListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });
    });
  });

  describe('error flow', () => {
    it('should transition loading → error → loading → loaded', async () => {
      const gameRepository = new MockGameRepository();
      gameRepository.setShouldFail(true);
      const gameListQueryRepository = new MockGameListQueryRepository();
      const usecase = new GameListUsecase(
        gameRepository,
        gameListQueryRepository,
        { games: [], totalItem: 0 }
      );

      const gameList = new UsecaseTester<
        GameListUsecase,
        GameListState,
        GameListAction,
        GameListParams
      >(usecase);

      expect(gameList.state).toEqual({
        type: 'loading',
        games: [],
        totalItem: 0,
        page: gameListQueryRepository.getPage(),
        query: gameListQueryRepository.getSearchQuery(),
        errorMessage: null,
        sortBy: gameListQueryRepository.getSortBy(),
        orderBy: gameListQueryRepository.getOrderBy(),
        itemPerPage: gameListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });

      await flushPromises();
      expect(gameList.state).toEqual({
        type: 'error',
        games: [],
        totalItem: 0,
        page: gameListQueryRepository.getPage(),
        query: gameListQueryRepository.getSearchQuery(),
        errorMessage: 'Failed to fetch games',
        sortBy: gameListQueryRepository.getSortBy(),
        orderBy: gameListQueryRepository.getOrderBy(),
        itemPerPage: gameListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });

      gameRepository.setShouldFail(false);
      gameList.dispatch({ type: 'FETCH' });
      expect(gameList.state).toEqual({
        type: 'loading',
        games: [],
        totalItem: 0,
        page: gameListQueryRepository.getPage(),
        query: gameListQueryRepository.getSearchQuery(),
        errorMessage: null,
        sortBy: gameListQueryRepository.getSortBy(),
        orderBy: gameListQueryRepository.getOrderBy(),
        itemPerPage: gameListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });

      await flushPromises();
      expect(gameList.state).toEqual({
        type: 'loaded',
        games: gameRepository.games,
        totalItem: gameRepository.games.length,
        page: gameListQueryRepository.getPage(),
        query: gameListQueryRepository.getSearchQuery(),
        errorMessage: null,
        sortBy: gameListQueryRepository.getSortBy(),
        orderBy: gameListQueryRepository.getOrderBy(),
        itemPerPage: gameListQueryRepository.getItemPerPage(),
        fetchDebounceDelay: 0,
      });
    });
  });

  it('should show loaded state when initial data is given', async () => {
    const gameRepository = new MockGameRepository();
    const gameListQueryRepository = new MockGameListQueryRepository();
    const games = [gameRepository.games[0]];
    const usecase = new GameListUsecase(
      gameRepository,
      gameListQueryRepository,
      { games, totalItem: 1 }
    );
    const gameList = new UsecaseTester<
      GameListUsecase,
      GameListState,
      GameListAction,
      GameListParams
    >(usecase);

    expect(gameList.state.type).toBe('loaded');
    expect(gameList.state.games).toEqual(games);
    expect(gameList.state.totalItem).toBe(games.length);
  });
});
