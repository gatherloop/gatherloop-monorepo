import { match, P } from 'ts-pattern';
import { GameCategory } from '../entities';
import { GameCategoryRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  gameCategories: GameCategory[];
  errorMessage: string | null;
};

export type GameCategoryListState = (
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'loaded' }
  | { type: 'error' }
  | { type: 'revalidating' }
) &
  Context;

export type GameCategoryListAction =
  | { type: 'FETCH' }
  | { type: 'FETCH_SUCCESS'; gameCategories: GameCategory[] }
  | { type: 'FETCH_ERROR'; message: string }
  | { type: 'REVALIDATE'; gameCategories: GameCategory[] }
  | { type: 'REVALIDATE_FINISH'; gameCategories: GameCategory[] };

export type GameCategoryListParams = {
  gameCategories: GameCategory[];
};

export class GameCategoryListUsecase extends Usecase<
  GameCategoryListState,
  GameCategoryListAction,
  GameCategoryListParams
> {
  params: GameCategoryListParams;
  repository: GameCategoryRepository;

  constructor(
    repository: GameCategoryRepository,
    params: GameCategoryListParams
  ) {
    super();
    this.repository = repository;
    this.params = params;
  }

  getInitialState() {
    const state: GameCategoryListState = {
      type: this.params.gameCategories.length >= 1 ? 'loaded' : 'idle',
      errorMessage: null,
      gameCategories: this.params.gameCategories,
    };
    return state;
  }

  getNextState(state: GameCategoryListState, action: GameCategoryListAction) {
    return match([state, action])
      .returnType<GameCategoryListState>()
      .with(
        [{ type: P.union('idle', 'error') }, { type: 'FETCH' }],
        ([state]) => ({ ...state, type: 'loading', errorMessage: null })
      )
      .with(
        [{ type: 'loading' }, { type: 'FETCH_SUCCESS' }],
        ([state, { gameCategories }]) => ({
          ...state,
          type: 'loaded',
          gameCategories,
          errorMessage: null,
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
        errorMessage: null,
      }))
      .with(
        [{ type: 'revalidating' }, { type: 'REVALIDATE_FINISH' }],
        ([state, { gameCategories }]) => ({
          ...state,
          type: 'loaded',
          gameCategories,
          errorMessage: null,
        })
      )
      .otherwise(() => state);
  }

  onStateChange(
    state: GameCategoryListState,
    dispatch: (action: GameCategoryListAction) => void
  ) {
    match(state)
      .with({ type: 'idle' }, () => dispatch({ type: 'FETCH' }))
      .with({ type: 'loading' }, () =>
        this.repository
          .fetchGameCategoryList()
          .then((gameCategories) =>
            dispatch({ type: 'FETCH_SUCCESS', gameCategories })
          )
          .catch(() =>
            dispatch({
              type: 'FETCH_ERROR',
              message: 'Failed to fetch game categories',
            })
          )
      )
      .with({ type: 'revalidating' }, ({ gameCategories }) => {
        this.repository
          .fetchGameCategoryList()
          .then((gameCategories) =>
            dispatch({ type: 'REVALIDATE_FINISH', gameCategories })
          )
          .catch(() => dispatch({ type: 'REVALIDATE_FINISH', gameCategories }));
      })
      .otherwise(() => undefined);
  }
}
