import { match } from 'ts-pattern';
import { getRejectionMessage } from '../entities';
import { GameRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  gameId: number | null;
  errorMessage: string | null;
};

export type GameDeleteState = (
  | { type: 'hidden' }
  | { type: 'shown' }
  | { type: 'deleting' }
  | { type: 'deletingSuccess' }
  | { type: 'deletingError' }
) &
  Context;

export type GameDeleteAction =
  | { type: 'SHOW_CONFIRMATION'; gameId: number }
  | { type: 'HIDE_CONFIRMATION' }
  | { type: 'DELETE' }
  | { type: 'DELETE_SUCCESS' }
  | { type: 'DELETE_ERROR'; errorMessage: string }
  | { type: 'DELETE_CANCEL' };

export class GameDeleteUsecase extends Usecase<
  GameDeleteState,
  GameDeleteAction
> {
  params: undefined;
  repository: GameRepository;

  constructor(repository: GameRepository) {
    super();
    this.repository = repository;
  }

  getInitialState(): GameDeleteState {
    return {
      type: 'hidden',
      gameId: null,
      errorMessage: null,
    };
  }
  getNextState(
    state: GameDeleteState,
    action: GameDeleteAction
  ): GameDeleteState {
    return match([state, action])
      .returnType<GameDeleteState>()
      .with(
        [{ type: 'hidden' }, { type: 'SHOW_CONFIRMATION' }],
        ([state, { gameId }]) => ({
          ...state,
          type: 'shown',
          gameId,
        })
      )
      .with([{ type: 'shown' }, { type: 'HIDE_CONFIRMATION' }], ([state]) => ({
        ...state,
        type: 'hidden',
        gameId: null,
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
          gameId: null,
        })
      )
      .otherwise(() => state);
  }
  onStateChange(
    state: GameDeleteState,
    dispatch: (action: GameDeleteAction) => void
  ): void {
    match(state)
      .with({ type: 'deleting' }, ({ gameId }) => {
        this.repository
          .deleteGameById(gameId ?? NaN)
          .then(() => dispatch({ type: 'DELETE_SUCCESS' }))
          .catch((error) =>
            dispatch({
              type: 'DELETE_ERROR',
              errorMessage: getRejectionMessage(error, 'Delete Game Error'),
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
