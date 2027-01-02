import { match } from 'ts-pattern';
import {
  GameCategory,
  GameCategoryForm,
  getRejectionMessage,
} from '../entities';
import { GameCategoryRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  errorMessage: string | null;
  values: GameCategoryForm;
};

export type GameCategoryUpdateState = (
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'loaded' }
  | { type: 'error' }
  | { type: 'submitting' }
  | { type: 'submitSuccess' }
  | { type: 'submitError' }
) &
  Context;

export type GameCategoryUpdateAction =
  | { type: 'FETCH' }
  | { type: 'FETCH_SUCCESS'; values: GameCategoryForm }
  | { type: 'FETCH_ERROR'; errorMessage: string }
  | { type: 'SUBMIT'; values: GameCategoryForm }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_ERROR'; errorMessage: string }
  | { type: 'SUBMIT_CANCEL' };

export type GameCategoryUpdateParams = {
  gameCategoryId: number;
  gameCategory: GameCategory | null;
};

export class GameCategoryUpdateUsecase extends Usecase<
  GameCategoryUpdateState,
  GameCategoryUpdateAction,
  GameCategoryUpdateParams
> {
  params: GameCategoryUpdateParams;
  repository: GameCategoryRepository;

  constructor(
    repository: GameCategoryRepository,
    params: GameCategoryUpdateParams
  ) {
    super();
    this.repository = repository;
    this.params = params;
  }

  getInitialState(): GameCategoryUpdateState {
    return {
      type: this.params.gameCategory !== null ? 'loaded' : 'idle',
      errorMessage: null,
      values: {
        name: this.params.gameCategory?.name ?? '',
      },
    };
  }

  getNextState(
    state: GameCategoryUpdateState,
    action: GameCategoryUpdateAction
  ): GameCategoryUpdateState {
    return match([state, action])
      .returnType<GameCategoryUpdateState>()
      .with([{ type: 'idle' }, { type: 'FETCH' }], ([state]) => ({
        ...state,
        type: 'loading',
      }))
      .with(
        [{ type: 'loading' }, { type: 'FETCH_ERROR' }],
        ([state, { errorMessage }]) => ({
          ...state,
          type: 'error',
          errorMessage,
        })
      )
      .with([{ type: 'error' }, { type: 'FETCH' }], ([state]) => ({
        ...state,
        type: 'loading',
      }))
      .with(
        [{ type: 'loading' }, { type: 'FETCH_SUCCESS' }],
        ([state, { values }]) => ({
          ...state,
          type: 'loaded',
          values,
        })
      )
      .with(
        [{ type: 'loaded' }, { type: 'SUBMIT' }],
        ([state, { values }]) => ({
          ...state,
          values,
          type: 'submitting',
        })
      )
      .with(
        [{ type: 'submitError' }, { type: 'SUBMIT' }],
        ([state, { values }]) => ({
          ...state,
          values,
          type: 'submitting',
        })
      )
      .with(
        [{ type: 'submitting' }, { type: 'SUBMIT_SUCCESS' }],
        ([state]) => ({
          ...state,
          type: 'submitSuccess',
        })
      )
      .with(
        [{ type: 'submitting' }, { type: 'SUBMIT_ERROR' }],
        ([state, { errorMessage }]) => ({
          ...state,
          type: 'submitError',
          errorMessage,
        })
      )
      .with(
        [{ type: 'submitError' }, { type: 'SUBMIT_CANCEL' }],
        ([state]) => ({
          ...state,
          type: 'loaded',
        })
      )
      .otherwise(() => state);
  }

  onStateChange(
    state: GameCategoryUpdateState,
    dispatch: (action: GameCategoryUpdateAction) => void
  ): void {
    match(state)
      .with({ type: 'idle' }, () => {
        dispatch({ type: 'FETCH' });
      })
      .with({ type: 'loading' }, () => {
        this.repository
          .fetchGameCategoryById(this.params.gameCategoryId)
          .then((gameCategory) =>
            dispatch({
              type: 'FETCH_SUCCESS',
              values: {
                name: gameCategory.name,
              },
            })
          )
          .catch(() =>
            dispatch({
              type: 'FETCH_ERROR',
              errorMessage: 'Failed to fetch game category',
            })
          );
      })
      .with({ type: 'submitting' }, ({ values }) => {
        this.repository
          .updateGameCategory(values, this.params.gameCategoryId)
          .then(() => dispatch({ type: 'SUBMIT_SUCCESS' }))
          .catch((error) =>
            dispatch({
              type: 'SUBMIT_ERROR',
              errorMessage: getRejectionMessage(
                error,
                'Failed to submit. Please try again.'
              ),
            })
          );
      })
      .otherwise(() => undefined);
  }
}
