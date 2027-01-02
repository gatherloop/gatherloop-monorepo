import { match, P } from 'ts-pattern';
import { Game } from '../entities';
import { GameRepository, GameListQueryRepository } from '../repositories';
import { createDebounce } from '../../utils/debounce';
import { Usecase } from './IUsecase';

type Context = {
  games: Game[];
  page: number;
  query: string;
  errorMessage: string | null;
  sortBy: 'created_at';
  orderBy: 'asc' | 'desc';
  itemPerPage: number;
  totalItem: number;
  fetchDebounceDelay: number;
};

export type GameListState = (
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'loaded' }
  | { type: 'error' }
  | { type: 'revalidating' }
  | { type: 'changingParams' }
) &
  Context;

export type GameListAction =
  | { type: 'FETCH' }
  | { type: 'FETCH_SUCCESS'; games: Game[]; totalItem: number }
  | { type: 'FETCH_ERROR'; message: string }
  | {
      type: 'CHANGE_PARAMS';
      page?: number;
      query?: string;
      fetchDebounceDelay?: number;
    }
  | { type: 'REVALIDATE'; games: Game[]; totalItem: number }
  | { type: 'REVALIDATE_FINISH'; games: Game[]; totalItem: number };

const changeParamsDebounce = createDebounce();

export type GameListParams = {
  games: Game[];
  totalItem: number;
  page?: number;
  query?: string;
  sortBy?: 'created_at';
  orderBy?: 'asc' | 'desc';
  itemPerPage?: number;
};

export class GameListUsecase extends Usecase<
  GameListState,
  GameListAction,
  GameListParams
> {
  params: GameListParams;
  gameRepository: GameRepository;
  gameListQueryRepository: GameListQueryRepository;

  constructor(
    gameRepository: GameRepository,
    gameListQueryRepository: GameListQueryRepository,
    params: GameListParams
  ) {
    super();
    this.gameRepository = gameRepository;
    this.gameListQueryRepository = gameListQueryRepository;
    this.params = params;
  }

  getInitialState() {
    const state: GameListState = {
      type: this.params.games.length >= 1 ? 'loaded' : 'idle',
      totalItem: this.params.totalItem,
      page: this.params.page || this.gameListQueryRepository.getPage(),
      query: this.params.query || this.gameListQueryRepository.getSearchQuery(),
      errorMessage: null,
      sortBy: this.params.sortBy || this.gameListQueryRepository.getSortBy(),
      orderBy: this.params.orderBy || this.gameListQueryRepository.getOrderBy(),
      itemPerPage:
        this.params.itemPerPage ||
        this.gameListQueryRepository.getItemPerPage(),
      fetchDebounceDelay: 0,
      games: this.params.games,
    };

    return state;
  }

  getNextState(state: GameListState, action: GameListAction) {
    return match([state, action])
      .returnType<GameListState>()
      .with(
        [{ type: P.union('idle', 'error') }, { type: 'FETCH' }],
        ([state]) => ({ ...state, type: 'loading', errorMessage: null })
      )
      .with(
        [{ type: 'loading' }, { type: 'FETCH_SUCCESS' }],
        ([state, { games, totalItem }]) => ({
          ...state,
          type: 'loaded',
          errorMessage: null,
          games,
          totalItem,
        })
      )
      .with(
        [{ type: 'loading' }, { type: 'FETCH_ERROR' }],
        ([state, { message }]) => ({
          ...state,
          type: 'error',
          errorMessage: message,
        })
      )
      .with([{ type: 'loaded' }, { type: 'FETCH' }], ([state]) => ({
        ...state,
        type: 'revalidating',
      }))
      .with(
        [
          {
            type: P.union(
              'loaded',
              'changingParams',
              'loading',
              'error',
              'revalidating'
            ),
          },
          { type: P.union('CHANGE_PARAMS') },
        ],
        ([state, { type: _type, fetchDebounceDelay = 0, ...params }]) => ({
          ...state,
          ...params,
          fetchDebounceDelay,
          type: 'changingParams',
        })
      )
      .with([{ type: 'changingParams' }, { type: 'FETCH' }], ([state]) => ({
        ...state,
        type: 'loading',
      }))
      .with(
        [{ type: 'changingParams' }, { type: 'REVALIDATE' }],
        ([state, { games, totalItem }]) => ({
          ...state,
          games,
          totalItem,
          type: 'revalidating',
        })
      )
      .with(
        [{ type: 'revalidating' }, { type: 'REVALIDATE_FINISH' }],
        ([state, { type: _type, ...params }]) => ({
          ...state,
          ...params,
          type: 'loaded',
        })
      )
      .otherwise(() => state);
  }

  onStateChange(
    state: GameListState,
    dispatch: (action: GameListAction) => void
  ) {
    match(state)
      .with({ type: 'idle' }, () => dispatch({ type: 'FETCH' }))
      .with(
        { type: 'loading' },
        ({ page, itemPerPage, orderBy, query, sortBy }) =>
          this.gameRepository
            .fetchGameList({ page, itemPerPage, orderBy, query, sortBy })
            .then(({ games, totalItem }) =>
              dispatch({ type: 'FETCH_SUCCESS', games, totalItem })
            )
            .catch(() =>
              dispatch({
                type: 'FETCH_ERROR',
                message: 'Failed to fetch games',
              })
            )
      )
      .with(
        { type: 'changingParams' },
        ({ page, itemPerPage, orderBy, query, sortBy, fetchDebounceDelay }) => {
          this.gameListQueryRepository.setPage(page);
          this.gameListQueryRepository.setItemPerPage(itemPerPage);
          this.gameListQueryRepository.setOrderBy(orderBy);
          this.gameListQueryRepository.setSearchQuery(query);
          this.gameListQueryRepository.setSortBy(sortBy);

          changeParamsDebounce(() => {
            const { games, totalItem } = this.gameRepository.getGameList({
              page,
              itemPerPage,
              orderBy,
              query,
              sortBy,
            });

            if (games.length > 0) {
              dispatch({ type: 'REVALIDATE', games, totalItem });
            } else {
              dispatch({ type: 'FETCH' });
            }
          }, fetchDebounceDelay);
        }
      )
      .with(
        { type: 'revalidating' },
        ({ page, itemPerPage, orderBy, query, sortBy, games, totalItem }) => {
          this.gameRepository
            .fetchGameList({
              page,
              itemPerPage,
              orderBy,
              query,
              sortBy,
            })
            .then(({ games, totalItem }) =>
              dispatch({ type: 'REVALIDATE_FINISH', games, totalItem })
            )
            .catch(() =>
              dispatch({ type: 'REVALIDATE_FINISH', games, totalItem })
            );
        }
      )
      .otherwise(() => undefined);
  }
}
