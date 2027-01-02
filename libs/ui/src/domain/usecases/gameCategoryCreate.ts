import { match } from 'ts-pattern';
import { GameCategoryForm, getRejectionMessage } from '../entities';
import { GameCategoryRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  errorMessage: string | null;
  values: GameCategoryForm;
};

export type GameCategoryCreateState = (
  | { type: 'loaded' }
  | { type: 'submitting' }
  | { type: 'submitSuccess' }
  | { type: 'submitError' }
) &
  Context;

export type GameCategoryCreateAction =
  | { type: 'SUBMIT'; values: GameCategoryForm }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_ERROR'; errorMessage: string }
  | { type: 'SUBMIT_CANCEL' };

export class GameCategoryCreateUsecase extends Usecase<
  GameCategoryCreateState,
  GameCategoryCreateAction
> {
  params: undefined;
  repository: GameCategoryRepository;

  constructor(repository: GameCategoryRepository) {
    super();
    this.repository = repository;
  }

  getInitialState(): GameCategoryCreateState {
    return {
      type: 'loaded',
      errorMessage: null,
      values: {
        name: '',
      },
    };
  }

  getNextState(
    state: GameCategoryCreateState,
    action: GameCategoryCreateAction
  ): GameCategoryCreateState {
    return match([state, action])
      .returnType<GameCategoryCreateState>()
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
    state: GameCategoryCreateState,
    dispatch: (action: GameCategoryCreateAction) => void
  ): void {
    match(state)
      .with({ type: 'submitting' }, ({ values }) => {
        this.repository
          .createGameCategory(values)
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
