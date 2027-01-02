import { match } from 'ts-pattern';
import { getRejectionMessage } from '../entities';
import { GameCategoryRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  gameCategoryId: number | null;
  errorMessage: string | null;
};

export type GameCategoryDeleteState = (
  | { type: 'hidden' }
  | { type: 'shown' }
  | { type: 'deleting' }
  | { type: 'deletingSuccess' }
  | { type: 'deletingError' }
) &
  Context;

export type GameCategoryDeleteAction =
  | { type: 'SHOW_CONFIRMATION'; gameCategoryId: number }
  | { type: 'HIDE_CONFIRMATION' }
  | { type: 'DELETE' }
  | { type: 'DELETE_SUCCESS' }
  | { type: 'DELETE_ERROR'; errorMessage: string }
  | { type: 'DELETE_CANCEL' };

export class GameCategoryDeleteUsecase extends Usecase<
  GameCategoryDeleteState,
  GameCategoryDeleteAction
> {
  params: undefined;
  repository: GameCategoryRepository;

  constructor(repository: GameCategoryRepository) {
    super();
    this.repository = repository;
  }

  getInitialState(): GameCategoryDeleteState {
    return {
      type: 'hidden',
      gameCategoryId: null,
      errorMessage: null,
    };
  }
  getNextState(
    state: GameCategoryDeleteState,
    action: GameCategoryDeleteAction
  ): GameCategoryDeleteState {
    return match([state, action])
      .returnType<GameCategoryDeleteState>()
      .with(
        [{ type: 'hidden' }, { type: 'SHOW_CONFIRMATION' }],
        ([state, { gameCategoryId }]) => ({
          ...state,
          type: 'shown',
          gameCategoryId,
        })
      )
      .with([{ type: 'shown' }, { type: 'HIDE_CONFIRMATION' }], ([state]) => ({
        ...state,
        type: 'hidden',
        gameCategoryId: null,
      }))
      .with([{ type: 'shown' }, { type: 'DELETE' }], ([state]) => ({
        ...state,
        type: 'deleting',
        errorMessage: null,
      }))
      .with(
        [{ type: 'deleting' }, { type: 'DELETE_ERROR' }],
        ([state, { errorMessage }]) => ({
          ...state,
          type: 'deletingError',
          errorMessage,
        })
      )
      .with(
        [{ type: 'deletingError' }, { type: 'DELETE_CANCEL' }],
        ([state]) => ({
          ...state,
          type: 'shown',
        })
      )
      .with([{ type: 'deleting' }, { type: 'DELETE_SUCCESS' }], ([state]) => ({
        ...state,
        type: 'deletingSuccess',
      }))
      .with(
        [{ type: 'deletingSuccess' }, { type: 'HIDE_CONFIRMATION' }],
        ([state]) => ({
          ...state,
          type: 'hidden',
          gameCategoryId: null,
        })
      )
      .otherwise(() => state);
  }
  onStateChange(
    state: GameCategoryDeleteState,
    dispatch: (action: GameCategoryDeleteAction) => void
  ): void {
    match(state)
      .with({ type: 'deleting' }, ({ gameCategoryId }) => {
        this.repository
          .deleteGameCategoryById(gameCategoryId ?? NaN)
          .then(() => dispatch({ type: 'DELETE_SUCCESS' }))
          .catch((error) =>
            dispatch({
              type: 'DELETE_ERROR',
              errorMessage: getRejectionMessage(
                error,
                'Delete Game Category Error'
              ),
            })
          );
      })
      .with({ type: 'deletingSuccess' }, () => {
        dispatch({ type: 'HIDE_CONFIRMATION' });
      })
      .with({ type: 'deletingError' }, () => {
        dispatch({ type: 'DELETE_CANCEL' });
      })
      .otherwise(() => undefined);
  }
}
